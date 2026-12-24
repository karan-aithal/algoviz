// Local tracer: compiles and traces the editor's C++ inside bubblewrap.
// Mounted on the Vite dev/preview server as POST /api/trace. Linux only.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { mkdir, mkdtemp, open, rename, rm, stat, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import type { TraceError, TraceInputs, TraceRecord, TraceResponse } from "../src/services/trace/types";
import { buildHarness, pickEntry, type Signature } from "./harness";
import { explain } from "./explain";

const TRACER_DIR = fileURLToPath(new URL(".", import.meta.url));
const FLAGS = ["-g", "-O0", "-std=c++20", "-D_GLIBCXX_ASSERTIONS", "-fPIC"];
const PRELUDE = "#pragma once\n#include <bits/stdc++.h>\nusing namespace std;\n";
const MAX_STEPS = 2000;
const MAX_BODY = 256 * 1024;

export class ToolsMissing extends Error {}

interface Run { code: number; stdout: string; stderr: string; timedOut: boolean }

interface BoxOptions { env?: Record<string, string>; ms?: number; fsize?: number; pch?: string }

/** Runs a command with no network, no home folder and only `job` writable. */
function box(job: string, command: string[], { env = {}, ms = 30_000, fsize = 64 << 20, pch }: BoxOptions = {}): Promise<Run> {
  const args = [
    "--unshare-all", "--die-with-parent", "--new-session", "--clearenv",
    "--setenv", "PATH", "/usr/bin:/bin", "--setenv", "HOME", "/job",
    "--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin",
    "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64",
    "--ro-bind-try", "/etc/alternatives", "/etc/alternatives",
    "--ro-bind-try", "/etc/ld.so.cache", "/etc/ld.so.cache",
    "--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp",
    "--ro-bind", TRACER_DIR, "/tracer",
    ...(pch ? ["--ro-bind", pch, "/pch"] : []),
    "--bind", job, "/job", "--chdir", "/job",
    ...Object.entries(env).flatMap(([k, v]) => ["--setenv", k, v]),
    // nproc is counted per user namespace from Linux 5.14, so the user's own
    // processes outside do not count. It includes threads (gdb starts one per core).
    "prlimit", `--as=${4 * 1024 ** 3}`, "--cpu=20", "--nproc=256", `--fsize=${fsize}`, "--", ...command,
  ];
  return new Promise((resolve, reject) => {
    execFile("bwrap", args, { timeout: ms, killSignal: "SIGKILL", maxBuffer: 8 << 20 }, (error, stdout, stderr) => {
      const e = error as (NodeJS.ErrnoException & { killed?: boolean }) | null;
      if (e?.code === "ENOENT") return reject(new ToolsMissing("bubblewrap (bwrap) is not installed"));
      resolve({ code: e ? (typeof e.code === "number" ? e.code : 1) : 0, stdout, stderr, timedOut: !!e?.killed });
    });
  });
}

/** Builds the precompiled header once per compiler version and flag set. */
let pchReady: Promise<string> | undefined;
function ensurePch(): Promise<string> {
  pchReady ??= (async () => {
    const version = await new Promise<string>((resolve, reject) => {
      execFile("g++", ["--version"], (e, out) => (e ? reject(new ToolsMissing("g++ is not installed")) : resolve(out)));
    });
    await new Promise<void>((resolve, reject) => {
      execFile("gdb", ["--version"], (e) => (e ? reject(new ToolsMissing("gdb is not installed")) : resolve()));
    });
    const root = join(homedir(), ".cache", "algoviz");
    const dir = join(root, `pch-${createHash("sha256").update(version + FLAGS.join(" ") + PRELUDE).digest("hex").slice(0, 16)}`);
    if (await stat(join(dir, "prelude.hpp.gch")).catch(() => null)) return dir;

    await mkdir(root, { recursive: true });
    const staging = await mkdtemp(join(root, "build-"));
    await writeFile(join(staging, "prelude.hpp"), PRELUDE);
    const built = await box(staging, ["g++", ...FLAGS, "-x", "c++-header", "prelude.hpp", "-o", "prelude.hpp.gch"], { fsize: 1 << 30, ms: 120_000 });
    if (built.code !== 0) throw new Error(`Precompiled header failed: ${built.stderr.slice(0, 500)}`);
    await rename(staging, dir).catch(() => rm(staging, { recursive: true, force: true }));
    return dir;
  })().catch((e) => {
    pchReady = undefined;
    throw e;
  });
  return pchReady;
}

/** Signatures by source, so changing only the inputs skips a compile and a gdb run. */
const signatures = new Map<string, Signature[]>();

function compile(job: string, pch: string, extra: string[]): Promise<Run> {
  return box(job, ["g++", ...FLAGS, "-include", "/pch/prelude.hpp", "-Winvalid-pch", "-fdiagnostics-format=json", ...extra], { pch });
}

interface GccDiagnostic {
  kind: string;
  message: string;
  locations?: { caret?: { file: string; line: number; column?: number; "display-column"?: number } }[];
}

function diagnostics(stderr: string): TraceError[] {
  const found: TraceError[] = [];
  for (const line of stderr.split("\n")) {
    if (!line.startsWith("[")) continue;
    let list: GccDiagnostic[];
    try { list = JSON.parse(line); } catch { continue; }
    for (const d of list) {
      const severity = d.kind.includes("error") ? "error" : "warning";
      const at = d.locations?.[0]?.caret;
      if (at?.file.endsWith("solution.cpp")) {
        found.push({ line: at.line, col: at.column ?? at["display-column"] ?? 1, message: d.message, severity });
      } else if (severity === "error") {
        found.push({ line: 1, col: 1, message: d.message, severity });
      }
    }
  }
  if (!found.some((e) => e.severity === "error")) {
    const text = stderr.split("\n").filter((l) => /error|undefined reference/.test(l) && !l.startsWith("[")).slice(0, 3).join(" ");
    found.push({ line: 1, col: 1, message: text || "Compilation failed", severity: "error" });
  }
  return found;
}

/** Reads a file the traced program could have tampered with: no links, no pipes. */
async function readJobFile(path: string, limit: number): Promise<string> {
  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK).catch(() => null);
  if (!handle) return "";
  try {
    const info = await handle.stat();
    if (!info.isFile()) return "";
    const buffer = Buffer.alloc(Math.min(info.size, limit));
    await handle.read(buffer, 0, buffer.length, 0);
    return buffer.toString("utf8");
  } finally {
    await handle.close();
  }
}

const stripCode = (source: string) =>
  source.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, " ");

/** LeetCode leaves these two to its judge and shows them only as a comment. */
const NODE_TYPES = {
  ListNode: `struct ListNode {
  int val;
  ListNode *next;
  ListNode() : val(0), next(nullptr) {}
  ListNode(int x) : val(x), next(nullptr) {}
  ListNode(int x, ListNode *next) : val(x), next(next) {}
};
`,
  TreeNode: `struct TreeNode {
  int val;
  TreeNode *left;
  TreeNode *right;
  TreeNode() : val(0), left(nullptr), right(nullptr) {}
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
  TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};
`,
};

/** Definitions for the node types `code` (comments stripped) uses but does not define. */
function missingTypes(code: string): string {
  return Object.entries(NODE_TYPES)
    .filter(([name]) => new RegExp(`\\b${name}\\b`).test(code))
    .filter(([name]) => !new RegExp(
      `\\b(struct|class)\\s+${name}\\b\\s*(final\\s*)?[:{]|\\}\\s*${name}\\s*;|\\busing\\s+${name}\\s*=`,
    ).test(code))
    .map(([, definition]) => definition)
    .join("");
}

export async function runTrace(source: string, inputs: TraceInputs): Promise<TraceResponse> {
  const pch = await ensurePch();
  const job = await mkdtemp(join(tmpdir(), "algoviz-"));
  try {
    await writeFile(join(job, "solution.cpp"), source);
    const code = stripCode(source);
    // a separate header, so the line numbers of the user's file do not move
    const types = missingTypes(code);
    if (types) await writeFile(join(job, "leetcode.hpp"), types);
    const given = types ? ["-include", "leetcode.hpp"] : [];
    let entry = "main";
    let unit = "solution.cpp";
    let primaryArray: string | null = null;
    let arrays: string[] = [];
    let detectedInputs: Extract<TraceResponse, { ok: true }>["detectedInputs"] = [];
    let stdin = "";

    if (/\bmain\s*\(/.test(code)) {
      if (/\b(cin|scanf|getline|getchar)\b/.test(code)) {
        stdin = String(inputs.strings?.stdin ?? "");
        detectedInputs = [{ name: "stdin", kind: "string", values: [], text: stdin }];
      }
    } else {
      let found = signatures.get(source);
      if (!found) {
        const object = await compile(job, pch, [...given, "-shared", "-fkeep-inline-functions", "solution.cpp", "-o", "sig.so"]);
        if (object.code !== 0) return { ok: false, errors: diagnostics(object.stderr) };
        const listed = await box(job, ["gdb", "-batch", "-nx", "-x", "/tracer/sig.py", "sig.so"]);
        const line = listed.stdout.split("\n").find((l) => l.startsWith("SIGS "));
        if (!line) return fail(`Could not read function signatures: ${listed.stderr.slice(0, 300)}`);
        found = JSON.parse(line.slice(5)) as Signature[];
        // ponytail: drop everything when full; LRU if people juggle that many sources
        if (signatures.size >= 100) signatures.clear();
        signatures.set(source, found);
      }
      const signature = pickEntry(found, source);
      if (!signature) return fail("No function definition found.");
      const harness = buildHarness(signature, inputs, source);
      if ("error" in harness) return fail(harness.error);
      await writeFile(join(job, "harness.cpp"), harness.code);
      ({ arrays, primaryArray, detectedInputs } = harness);
      entry = signature.name;
      unit = "harness.cpp";
    }

    const built = await compile(job, pch, [...given, unit, "-o", "prog"]);
    if (built.code !== 0) return { ok: false, errors: diagnostics(built.stderr), detectedInputs, primaryArray };
    const warnings = built.stderr.includes('"kind": "warning"')
      ? diagnostics(built.stderr).filter((e) => e.severity === "warning")
      : [];

    await writeFile(join(job, "stdin.txt"), stdin);
    const run = await box(job, ["gdb", "-batch", "-nx", "-x", "/tracer/trace.py", "prog"], {
      env: { ENTRY: entry, AV: arrays.join(","), MAX_STEPS: String(MAX_STEPS) },
      ms: 15_000,
    });

    const records: TraceRecord[] = [];
    const returns: Extract<TraceResponse, { ok: true }>["returns"] = [];
    for (const line of (await readJobFile(join(job, "trace.jsonl"), 12 << 20)).split("\n")) {
      if (!line) continue;
      let record: TraceRecord;
      try { record = JSON.parse(line); } catch { continue; } // cut off by a kill
      if (record.stack?.length) records.push(record);
      else returns.push(...(record.returns ?? []));
    }

    let status = run.stdout.match(/^TRACE status=(.*)$/m)?.[1] ?? (run.timedOut ? "time limit" : "");
    if (!status) return fail(`Tracer failed: ${run.stderr.slice(0, 300)}`);
    const assertion = run.stderr.match(/Assertion '.*' failed/)?.[0];
    if (assertion) status += ` (${assertion})`;

    const output = (await readJobFile(join(job, "stdout.txt"), 64 * 1024)).split("\n");
    if (output.at(-1) === "") output.pop();
    return { ok: true, records, returns, status, entry, primaryArray, detectedInputs, output: output.slice(0, 200), warnings };
  } finally {
    await rm(job, { recursive: true, force: true });
  }
}

function fail(message: string): TraceResponse {
  return { ok: false, errors: [{ line: 1, col: 1, message, severity: "error" }] };
}

// ── HTTP ──────────────────────────────────────────────────────────────────────

const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

/** Only this machine, and only this app's own page: the endpoint runs code. */
export function allowed(req: Pick<IncomingMessage, "headers" | "socket">): boolean {
  const { host, origin } = req.headers;
  if (!host || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return false; // DNS rebinding
  if (origin !== `http://${host}` && origin !== `https://${host}`) return false; // cross-site
  if (!req.headers["content-type"]?.startsWith("application/json")) return false;
  return LOOPBACK.has(req.socket.remoteAddress ?? "");
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

/** The JSON body of an allowed request; null once an error has been sent. */
async function body(req: IncomingMessage, res: ServerResponse): Promise<Record<string, unknown> | null> {
  if (req.method !== "POST" || !allowed(req)) {
    send(res, 403, { error: "forbidden" });
    return null;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) {
      send(res, 413, { error: "source too large" });
      return null;
    }
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>;
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  try {
    const sent = await body(req, res);
    if (!sent) return;
    const { source, inputs } = sent as { source: unknown; inputs: TraceInputs };
    if (typeof source !== "string" || !inputs) return send(res, 400, { error: "bad request" });
    send(res, 200, await runTrace(source, inputs));
  } catch (e) {
    if (e instanceof ToolsMissing) return send(res, 501, { error: e.message });
    send(res, 200, fail(`Tracer error: ${e instanceof Error ? e.message : String(e)}`));
  }
}

async function handleExplain(req: IncomingMessage, res: ServerResponse) {
  try {
    const sent = await body(req, res);
    if (!sent) return;
    if (typeof sent.source !== "string") return send(res, 400, { error: "bad request" });
    const found = Array.isArray(sent.found) ? sent.found.filter((s): s is string => typeof s === "string") : [];
    // nobody waits any more: do not keep the CPU busy
    const stop = new AbortController();
    res.on("close", () => stop.abort());
    send(res, 200, { guess: await explain(sent.source, found, stop.signal) });
  } catch {
    send(res, 400, { error: "bad request" });
  }
}

export function tracer(): Plugin {
  const mount = (server: { middlewares: { use(path: string, fn: (req: IncomingMessage, res: ServerResponse) => void): unknown } }) => {
    if (process.platform !== "linux") return; // the app falls back to its built-in engine
    server.middlewares.use("/api/trace", (req, res) => void handle(req, res));
    server.middlewares.use("/api/explain", (req, res) => void handleExplain(req, res));
  };
  return { name: "algoviz-tracer", configureServer: mount, configurePreviewServer: mount };
}

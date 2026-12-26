// Turns tracer records into the Step[] the renderers already understand.
// A record is the state before its line runs, so one step = "line L ran",
// shown with the state of the following record.
import type { Entry } from "@algoviz/core/models/Entry";
import type { CallStackFrame, Step } from "@algoviz/core/models/Step";
import type { HighlightKind } from "@algoviz/core/models/Highlight";
import type { StepAction } from "@algoviz/core/models/actions/StepAction";
import type { VizHints, WidgetHint } from "@algoviz/core/models/VizHints";
import { RuntimeFactory } from "@algoviz/core/runtime/factory/RuntimeFactory";
import { StatisticsCollector } from "@algoviz/core/runtime/statistics/StatisticsCollector";
import { ExecutionGuard } from "@algoviz/core/runtime/executor/ExecutionGuard";
import { OperationExecutor } from "@algoviz/core/runtime/executor/OperationExecutor";
import { StepBuilder } from "@algoviz/core/runtime/builders/StepBuilder";
import { buildProfile, parseAnnotations, type StaticFacts } from "@algoviz/parser";
import { buildGraph, type GraphData } from "./graph";
import { recognize, structures, type Finding, type Snapshot } from "./recognize";
import { BACK_LINKS, graphNames, type TraceFrame, type TraceNode, type TraceRecord, type TraceResult, type TraceValue } from "./types";

type Item = number | string | boolean;
type Mem = Record<string, TraceValue>;

export type Shape =
  | { kind: "scalar"; value: Item }
  | { kind: "seq"; items: Item[]; as?: string } // `as`: stack, queue, deque or heap
  | { kind: "matrix"; rows: Item[][] }
  | { kind: "map"; pairs: { key: Item; value: Item }[] }
  | { kind: "set"; items: Item[] }
  | { kind: "cursor"; target: string; off: number }
  | { kind: "node"; id: string | null; label: string } // list or tree node pointer
  | { kind: "text"; value: string; parts: string[] }; // an object, one part per field

const isObject = (v: TraceValue): v is { [key: string]: TraceValue } =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isItem = (v: unknown): v is Item => typeof v === "number" || typeof v === "string" || typeof v === "boolean";

/** Whether a `$to` is the object itself, not null or "deleted". */
const pointsTo = (to: TraceValue) => to !== null && isObject(to);

function text(v: TraceValue): string {
  if (v === null) return "null";
  if (isItem(v)) return String(v);
  if (Array.isArray(v)) return `[${v.map(text).join(", ")}]`;
  if ("$items" in v) return text(v.$items);
  if ("$node" in v) return v.$node === null ? "null" : String(v.$label);
  if ("$map" in v) return `{${(v.$map as TraceValue[][]).map(([k, x]) => `${text(k)}: ${text(x)}`).join(", ")}}`;
  if ("$set" in v) return `{${(v.$set as TraceValue[]).map(text).join(", ")}}`;
  if ("$ref" in v) return `&${String(v.$ref).split("@")[0]}[${text(v.$off)}]`;
  if ("$ptr" in v) return v.$to === undefined ? "ptr" : `${pointsTo(v.$to) ? "&" : ""}${text(v.$to)}`;
  if ("first" in v && "second" in v) return `(${text(v.first)}, ${text(v.second)})`;
  return `{${Object.entries(v).map(([k, x]) => `${k}: ${text(x)}`).join(", ")}}`;
}

// cells print numbers and strings only: true/false show as 1/0, as cout would
const item = (v: TraceValue): Item => (typeof v === "boolean" ? Number(v) : isItem(v) ? v : text(v));

/** Values `to` holds beyond those of `from`, counting duplicates. */
function extra(from: Item[], to: Item[]): Item[] {
  const rest = [...from];
  return to.filter((value) => {
    const at = rest.indexOf(value);
    if (at < 0) return true;
    rest.splice(at, 1);
    return false;
  });
}

/** What a serialized value looks like on screen; undefined = not shown. */
function shape(v: TraceValue | undefined, mem: Mem): Shape | undefined {
  if (v === undefined || v === null) return undefined;
  if (isItem(v)) return { kind: "scalar", value: v };
  if (Array.isArray(v)) {
    // rows may be deques, stacks or lists (an adjacency list)
    const rows = v.map((row) => (row !== null && isObject(row) && "$items" in row ? row.$items : row));
    const isGrid = v.length > 0 && rows.every((row) => Array.isArray(row) && row.every(isItem));
    return isGrid ? { kind: "matrix", rows: (rows as TraceValue[][]).map((row) => row.map(item)) } : { kind: "seq", items: v.map(item) };
  }
  if ("$ref" in v) {
    const target = String(v.$ref);
    const off = Number(v.$off);
    return off > 0 ? { kind: "cursor", target, off } : shape(mem[target], mem);
  }
  if ("$ptr" in v) {
    if (v.$to === undefined) return undefined;
    const to = pointsTo(v.$to) ? shape(v.$to, mem) : undefined;
    return { kind: "text", value: text(v), parts: to?.kind === "text" ? to.parts : [text(v)] };
  }
  if ("$node" in v) return { kind: "node", id: v.$node === null ? null : String(v.$node), label: text(v) };
  if ("$items" in v) return { kind: "seq", items: (v.$items as TraceValue[]).map(item), as: String(v.$as) };
  if ("$map" in v) {
    return { kind: "map", pairs: (v.$map as TraceValue[][]).map(([key, value]) => ({ key: item(key), value: item(value) })) };
  }
  if ("$set" in v) return { kind: "set", items: (v.$set as TraceValue[]).map(item) };
  if ("first" in v && "second" in v) return { kind: "text", value: text(v), parts: [text(v)] };
  // what a lambda has captured is not data of the program, nor is an object without fields
  const fields = Object.entries(v).filter(([name]) => !name.startsWith("__"));
  if (!fields.length) return undefined;
  return { kind: "text", value: text(v), parts: fields.map(([name, x]) => `${name}: ${text(x)}`) };
}

/** Every variable in scope: globals, then frames from outermost to innermost. */
function visible(r: TraceRecord): Map<string, TraceValue> {
  const vars = new Map(Object.entries(r.globals));
  for (const frame of r.stack) for (const [name, v] of Object.entries(frame.vars)) vars.set(name, v);
  return vars;
}

/** For programs with their own main(): the list that changes most. */
function pickPrimary(records: readonly TraceRecord[], isGraph: (name: string) => boolean): string | null {
  const last = new Map<string, string>();
  const changes = new Map<string, number>();
  for (const r of records) {
    for (const [name, v] of visible(r)) {
      const s = shape(v, r.mem);
      // a queue or stack is never the main array, however often it changes
      if (s?.kind !== "seq" || s.as || isGraph(name)) continue;
      const now = JSON.stringify(s.items);
      const before = last.get(name);
      changes.set(name, (changes.get(name) ?? 0) + (before !== undefined && before !== now ? 1 : 0));
      last.set(name, now);
    }
  }
  return [...changes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** Contents of the main array, preferring the outermost frame that names it. */
function primaryItems(r: TraceRecord, name: string): Item[] | null {
  const candidates = [...r.stack.map((f) => f.vars[name]), r.globals[name], r.mem.av_arr];
  for (const v of candidates) {
    const s = shape(v, r.mem);
    if (s?.kind === "seq") return s.items;
  }
  return null;
}

// ── Source line analysis ─────────────────────────────────────────────────────

const stripSource = (source: string) =>
  source.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (m) => m.replace(/[^\n]/g, " "));

const SUBSCRIPT = /([A-Za-z_]\w*)\s*\[([^[\]]+)\](?:\s*\[([^[\]]+)\])?/g;
const TEMPLATE = /\b(vector|map|unordered_map|set|unordered_set|pair|queue|stack|deque|priority_queue|static_cast|greater|less)\s*<[^()=;]*>/g;
const RELATIONAL = /==|!=|<=|>=|(?<!<)<(?![<=])|(?<![->])>(?![>=])/;

/** Value of `var`, `var±n`, `n`, `++var`. Anything else is left alone rather
 *  than asking gdb to evaluate user expressions, which can have side effects. */
function evalIndex(expr: string, vars: Map<string, TraceValue>): number | undefined {
  const num = (s: string) => {
    if (/^\d+$/.test(s)) return Number(s);
    const v = vars.get(s);
    return typeof v === "number" ? v : undefined;
  };
  const e = expr.trim();
  const unary = e.match(/^(\+\+|--)?\s*(\w+)\s*(?:\+\+|--)?$/);
  if (unary) {
    const v = num(unary[2]);
    return v === undefined ? undefined : v + (unary[1] === "++" ? 1 : unary[1] === "--" ? -1 : 0);
  }
  const binary = e.match(/^(\w+)\s*([+-])\s*(\w+)$/);
  if (!binary) return undefined;
  const a = num(binary[1]);
  const b = num(binary[3]);
  return a === undefined || b === undefined ? undefined : binary[2] === "+" ? a + b : a - b;
}

interface Access { name: string; i: number; j?: number }

function accesses(line: string, vars: Map<string, TraceValue>): Access[] {
  const found: Access[] = [];
  for (const m of line.matchAll(SUBSCRIPT)) {
    const i = evalIndex(m[2], vars);
    const j = m[3] === undefined ? undefined : evalIndex(m[3], vars);
    if (i === undefined || (m[3] !== undefined && j === undefined)) continue;
    found.push({ name: m[1], i, j });
  }
  return found;
}

/** The parts of a line that actually compare something. */
const comparisons = (line: string) =>
  line.replace(TEMPLATE, " ").split(/&&|\|\||;|\?/).filter((part) => RELATIONAL.test(part)).join(" ; ");

// ── Viz profile, derived from traced values instead of the AST ───────────────

function traceFacts(records: readonly TraceRecord[], code: string, trace: TraceResult): StaticFacts {
  const numbers = new Set<string>();
  const ints = new Set<string>();
  const maps = new Set<string>();
  const sets = new Set<string>();
  const changedMaps = new Set<string>();
  const notCounters = new Set<string>();
  const previous = new Map<string, Map<Item, Item>>();

  for (const r of records) {
    for (const [name, v] of visible(r)) {
      const s = shape(v, r.mem);
      if (s?.kind === "scalar" && typeof s.value === "number") {
        numbers.add(name);
        if (Number.isInteger(s.value)) ints.add(name);
      } else if (s?.kind === "set") {
        maps.add(name);
        sets.add(name);
      } else if (s?.kind === "map") {
        maps.add(name);
        const now = new Map(s.pairs.map((p) => [p.key, p.value]));
        const before = previous.get(name);
        for (const [key, value] of now) {
          const old = before?.get(key);
          if (old === value) continue;
          changedMaps.add(name);
          if (value !== (old === undefined ? 1 : Number(old) + 1)) notCounters.add(name);
        }
        previous.set(name, now);
      }
    }
  }

  const subscripts = [...code.matchAll(SUBSCRIPT)]
    .filter((m) => /^\s*[A-Za-z_]\w*\s*$/.test(m[2]))
    .map((m) => ({ array: m[1], indexVar: m[2].trim() }));

  return {
    intVars: [...ints],
    subscripts,
    counterMaps: [...changedMaps].filter((m) => !notCounters.has(m)),
    readOnlyPreloopMaps: [],
    hashSets: [...sets],
    mapLikeNames: [...maps],
    scalarNames: [...numbers],
    matrixParams: trace.detectedInputs
      .filter((d) => d.kind === "matrix")
      .map((d) => {
        const rows = d.rows ?? [];
        const cols = rows[0]?.length ?? 0;
        return { name: d.name, rows: rows.length, cols, uniform: rows.every((row) => row.length === cols) };
      }),
  };
}

// ── Call tree ────────────────────────────────────────────────────────────────

interface CallNode { id: string; label: string; parentId: string | null; depth: number; done: boolean; returnVal?: number }

/** `ns::Stack<std::pair<int, int> >::push<int>` -> `push` */
const shortName = (fn: string) => {
  for (let before = ""; before !== fn; ) [before, fn] = [fn, fn.replace(/<[^<>]*>/g, "")];
  return fn.split("::").at(-1)!;
};
/** Scalar arguments as they are, node pointers as the node's value. */
const callLabel = (f: TraceFrame) => {
  const shown = f.args.map((a) => f.vars[a]).flatMap((v) =>
    isItem(v) ? [v] : v !== null && isObject(v) && "$node" in v ? [text(v)] : [],
  );
  return `${shortName(f.fn)}(${shown.join(", ")})`;
};

class CallTree {
  nodes: CallNode[] = [];
  path: { id: string; fn: string }[] = [];
  private count = 0;

  update(r: TraceRecord) {
    let keep = 0;
    while (keep < this.path.length && keep < r.stack.length && this.path[keep].fn === r.stack[keep].fn) keep++;
    const returns = [...r.returns];
    while (this.path.length > keep) this.close(this.path.pop()!, returns);
    for (let d = keep; d < r.stack.length; d++) {
      const id = `c${this.count++}`;
      this.nodes.push({ id, label: callLabel(r.stack[d]), parentId: this.path.at(-1)?.id ?? null, depth: d, done: false });
      this.path.push({ id, fn: r.stack[d].fn });
    }
  }

  finish(returns: [string, TraceValue][]) {
    const queue = [...returns];
    while (this.path.length) this.close(this.path.pop()!, queue);
  }

  private close(frame: { id: string; fn: string }, returns: [string, TraceValue][]) {
    const at = returns.findIndex(([fn]) => fn === frame.fn);
    const value = at >= 0 ? returns.splice(at, 1)[0][1] : undefined;
    // replace, never mutate: earlier steps share the node objects
    this.nodes = this.nodes.map((n) =>
      n.id === frame.id ? { ...n, done: true, returnVal: typeof value === "number" ? value : undefined } : n,
    );
  }
}

// ── Lists and trees ──────────────────────────────────────────────────────────

/** Updates the drawing order of the nodes. Nodes keep their place once drawn, so
 *  reversing a list flips its arrows instead of shuffling the boxes. */
function arrange(order: string[], heap: Record<string, TraceNode>) {
  const kept = order.filter((id) => heap[id]);
  const fresh = new Set(Object.keys(heap).filter((id) => !kept.includes(id)));
  const forward = (id: string) => heap[id].links.filter(([name]) => !BACK_LINKS.has(name)).map(([, to]) => to);
  const linked = new Set([...fresh].flatMap(forward));
  // start at the heads of new chains; what is left after that is in a cycle
  for (const start of [...[...fresh].filter((id) => !linked.has(id)), ...fresh]) {
    const chain: string[] = [];
    let id: string | undefined = start;
    while (id && fresh.delete(id)) {
      chain.push(id);
      id = forward(id)[0];
    }
    if (!chain.length) continue;
    // before the node the chain leads to, else after the one that leads to it
    let at = id ? kept.indexOf(id) : -1;
    if (at < 0) {
      const from = kept.findIndex((k) => forward(k).includes(chain[0]));
      at = from < 0 ? kept.length : from + 1;
    }
    kept.splice(at, 0, ...chain);
  }
  order.splice(0, order.length, ...kept);
}

/** What changed among the nodes between two records, in words. */
function nodeChanges(before: Record<string, TraceNode>, after: Record<string, TraceNode>): string[] {
  const changes: string[] = [];
  for (const [id, node] of Object.entries(after)) {
    const old = before[id];
    if (!old) {
      changes.push(`new node ${node.label}`);
      continue;
    }
    if (old.label !== node.label) changes.push(`node ${old.label} = ${node.label}`);
    if (node.tree && node.links.some(([name]) => name.includes("["))) continue;
    const names = new Set([...old.links, ...node.links].map(([name]) => name));
    for (const name of names) {
      const was = old.links.find(([n]) => n === name)?.[1];
      const now = node.links.find(([n]) => n === name)?.[1];
      if (was !== now) changes.push(`${node.label}.${name} = ${now ? (after[now]?.label ?? "?") : "null"}`);
    }
  }
  return changes;
}

/** A returned node in words: the values of a list, or the node's own value. */
function returned(value: TraceValue, heap: Record<string, TraceNode>): string {
  if (value === null || !isObject(value) || !("$node" in value)) return text(value);
  let id: string | undefined = value.$node === null ? undefined : String(value.$node);
  if (!id || !heap[id] || heap[id].tree) return value.$node === null ? "null" : `node ${text(value)}`;
  const values: string[] = [];
  const seen = new Set<string>();
  for (; id && heap[id] && !seen.has(id); id = heap[id].links.find(([name]) => name === "next")?.[1]) {
    seen.add(id);
    values.push(heap[id].label);
  }
  return `[${values.join(", ")}]`;
}

// ── Projection ───────────────────────────────────────────────────────────────

const INDEX_NAMES = ["i", "j", "k", "l", "r", "m", "p", "q", "lo", "hi", "mid", "low", "high",
  "left", "right", "start", "end", "ptr", "idx", "pos", "cur", "prev", "next", "head", "tail"];
const MAX_TREE_NODES = 200;

export function project(source: string, trace: TraceResult, input: Entry<number>[]): { steps: Step[]; primaryArray: string | null; findings: Finding[]; uses: string[] } {
  const { records } = trace;
  const isGraph = graphNames(source);
  const primary = trace.primaryArray ?? (trace.entry === "main" ? pickPrimary(records, isGraph) : null);
  const code = stripSource(source);
  const lines = code.split("\n");
  const rawLines = source.split("\n");

  // mirror of the collection: items[k] is held by entry ids[k]
  let items: Item[] = [];
  let ids: string[] = [];
  let nextId = 0;
  const stats = new StatisticsCollector();
  const holding = (values: Item[]) => {
    items = [...values];
    ids = items.map((_, i) => (input.length === items.length ? input[i].id : `n${i}`));
    nextId = items.length;
    const collection = new RuntimeFactory().create("array", items.map((value, i) => ({ id: ids[i], value })));
    // the tracer already caps the run, and one line can change many cells
    return { collection, executor: new OperationExecutor(collection, stats, new ExecutionGuard({ maxSteps: Number.MAX_SAFE_INTEGER })) };
  };
  const atStart = primary && records[0] ? primaryItems(records[0], primary) : null;
  let live = atStart !== null; // a local array is not there before its own line
  let { collection, executor } = holding(atStart ?? []);
  const builder = new StepBuilder();

  const facts = traceFacts(records, code, trace);
  const shots = records.map((r): Snapshot => ({
    line: r.line,
    fns: r.stack.map((f) => f.fn),
    vars: new Map([...visible(r)].flatMap(([name, v]) => {
      const s = shape(v, r.mem);
      return s ? [[name, s] as const] : [];
    })),
    nodes: r.heap ?? {},
  }));
  const findings = recognize(code, shots, trace.output);
  const profile = buildProfile(facts, parseAnnotations(source));
  // what was recognised decides which indexes are drawn as pointers
  const pair = findings.find((f) => f.pointers)?.pointers;
  if (pair && !profile.off) {
    profile.pointerRoles[pair.left] ??= "left";
    profile.pointerRoles[pair.right] ??= "right";
    if (pair.window) profile.window ??= { left: pair.left, right: pair.right };
  }
  const widgets: WidgetHint[] = [
    ...profile.freqMaps.map((f): WidgetHint => ({ target: f.map, kind: "freqmap", needTarget: f.need })),
    ...profile.sets.map((s): WidgetHint => ({ target: s, kind: "set" })),
    ...profile.charts.map((c): WidgetHint => ({ target: c, kind: "chart" })),
    ...profile.boards.map((b): WidgetHint => ({ target: b.name, kind: "board", boxSize: b.boxSize })),
  ];
  const indexNames = new Set([...INDEX_NAMES, ...facts.subscripts.map((s) => s.indexVar)]);

  const recursive = records.some((r) => new Set(r.stack.map((f) => f.fn)).size < r.stack.length);
  const tree = new CallTree();
  if (records[0]) tree.update(records[0]);

  const shownName = (target: string) => (target === "av_arr" ? (primary ?? "array") : target.split("@")[0]);

  const display = (v: TraceValue | undefined, mem: Mem): unknown => {
    const s = shape(v, mem);
    switch (s?.kind) {
      case "scalar": return s.value;
      case "seq":
      case "set": return s.items;
      case "matrix": return s.rows;
      case "map": return s.pairs;
      case "cursor": return `${shownName(s.target)}[${s.off}]`;
      case "node": return s.id === null ? "null" : `→ ${s.label}`;
      case "text": return s.value;
      default: return undefined;
    }
  };
  const displayAll = (vars: Iterable<[string, TraceValue]>, mem: Mem) => {
    const out: Record<string, unknown> = {};
    for (const [name, v] of vars) {
      const d = display(v, mem);
      if (d !== undefined) out[name] = d;
    }
    return out;
  };

  const nodeOrder: string[] = [];

  /** Variables plus the `__` channels the renderer draws widgets from. */
  const stateOf = (r: TraceRecord) => {
    const vars = visible(r);
    const out = displayAll(vars, r.mem);
    const namedArrays: { name: string; values: Item[]; as?: string }[] = [];
    const matrices: { name: string; rows: Item[][] }[] = [];
    const hashmaps: Record<string, { key: Item; value: Item }[]> = {};
    const graphs: GraphData[] = [];
    const texts: Record<string, string[]> = {}; // read as a whole, not letter by letter
    for (const [name, v] of vars) {
      const graph = isGraph(name) ? buildGraph(name, v, vars, r.mem) : null;
      if (graph) {
        graphs.push(graph);
        continue; // drawn once, as a graph
      }
      const s = shape(v, r.mem);
      if (s?.kind === "text") texts[name] = s.parts;
      else if (s?.kind === "cursor" || s?.kind === "node") texts[name] = [String(out[name])];
      const aliasesPrimary = name === primary || (v !== null && isObject(v) && v.$ref === "av_arr");
      // an emptied stack or queue stays on screen
      if (s?.kind === "seq" && (s.items.length || s.as) && !aliasesPrimary) namedArrays.push({ name, values: s.items, as: s.as });
      else if (s?.kind === "matrix") matrices.push({ name, rows: s.rows });
      else if (s?.kind === "map") hashmaps[name] = s.pairs;
      else if (s?.kind === "set") hashmaps[name] = s.items.map((x) => ({ key: x, value: x }));
    }
    if (namedArrays.length) out.__namedArrays__ = namedArrays;
    if (matrices.length) out.__matrices__ = matrices;
    out.__hashmaps__ = hashmaps;
    out.__texts__ = texts;
    // union find: each item points at its parent, so the sets show as trees
    // (a root may hold the size of its set, below zero)
    // ponytail: drawn on the graph circle; a forest layout if it reads badly
    for (const f of findings) {
      if (f.id !== "union-find") continue;
      const s = shape(vars.get(f.variables[0]), r.mem);
      if (s?.kind !== "seq") continue;
      const forest = buildGraph(f.variables[0], s.items.map((p, i) => (p === i || Number(p) < 0 ? [] : [Number(p)])), new Map(), r.mem);
      if (forest) graphs.push(forest);
    }
    if (graphs.length) out.__graphs__ = graphs;
    const nodes = r.heap ?? {};
    arrange(nodeOrder, nodes);
    if (nodeOrder.length) {
      const pointers: Record<string, string[]> = {};
      for (const [name, v] of vars) {
        const s = shape(v, r.mem);
        if (s?.kind === "node" && s.id && nodes[s.id]) (pointers[s.id] ??= []).push(name);
        for (const id of nodeOrder) if (nodes[id].names?.includes(name)) (pointers[id] ??= []).unshift(name);
      }
      out.__nodes__ = { nodes: nodeOrder.map((id) => ({ id, ...nodes[id] })), pointers };
    }
    if (recursive && tree.nodes.length <= MAX_TREE_NODES) {
      out.__callTree__ = tree.nodes;
      out.__callPath__ = tree.path.map((p) => p.id);
    }
    return out;
  };

  const callStackOf = (r: TraceRecord): CallStackFrame[] =>
    r.stack.map((f) => ({ functionName: shortName(f.fn), line: f.line, variables: displayAll(Object.entries(f.vars), r.mem) }));

  const vizOf = (vars: Map<string, TraceValue>): VizHints | undefined => {
    if (profile.off) return undefined;
    const left = profile.window && vars.get(profile.window.left);
    const right = profile.window && vars.get(profile.window.right);
    const regions: VizHints["regions"] =
      primary && typeof left === "number" && typeof right === "number" && left <= right
        ? [{ kind: "window", target: primary, fromIndex: left, toIndex: right, dimOutside: true }]
        : undefined;
    const aggregates: Record<string, string | number> = {};
    for (const name of profile.aggregates) {
      const v = vars.get(name);
      if (typeof v === "number" || typeof v === "boolean") aggregates[name] = Number(v);
    }
    const roles = Object.keys(profile.pointerRoles).length ? (profile.pointerRoles as VizHints["pointerRoles"]) : undefined;
    const target = vars.get("target");
    const headerText = primary && typeof target === "number" ? `${primary} · target = ${target}` : undefined;
    const cursors = pair && { target: findings.find((f) => f.pointers)!.variables[0], names: [pair.left, pair.right] };
    if (!cursors && !regions && !widgets.length && !Object.keys(aggregates).length && !roles && !headerText) return undefined;
    return {
      version: 1,
      headerText,
      regions,
      aggregates: Object.keys(aggregates).length ? aggregates : undefined,
      pointerRoles: roles,
      widgets: widgets.length ? widgets : undefined,
      cursors,
    };
  };

  const exec = (operation: Parameters<OperationExecutor["execute"]>[0]) => executor.execute(operation);
  let pending: { at: number; before: Item; after: Item; step: number } | null = null;

  /** Brings the collection to `next`, naming what happened. */
  const applyPrimary = (next: Item[], step: number): { swapped?: [number, number]; changed: number[]; message: string } | null => {
    const label = primary ?? "array";
    const swapIds = (i: number, j: number) => {
      exec({ type: "Swap", aId: ids[i], bId: ids[j] });
      [ids[i], ids[j]] = [ids[j], ids[i]];
    };
    const swapped = (i: number, j: number) => ({
      swapped: [i, j] as [number, number],
      changed: [i, j],
      message: `Swap ${label}[${i}]=${next[i]} and ${label}[${j}]=${next[j]}`,
    });

    if (next.length === items.length) {
      const changed = next.flatMap((v, i) => (v === items[i] ? [] : [i]));
      if (!changed.length) return null;
      const [c, d] = changed;
      if (changed.length === 2 && items[c] === next[d] && items[d] === next[c]) {
        swapIds(c, d);
        items = [...next];
        pending = null;
        return swapped(c, d);
      }
      // `tmp = a[i]; a[i] = a[j]; a[j] = tmp;` is a swap seen in two halves
      if (changed.length === 1 && pending && pending.at !== c && step - pending.step <= 3
          && next[c] === pending.before && items[c] === pending.after) {
        const i = pending.at;
        swapIds(i, c);
        exec({ type: "Set", id: ids[c], value: next[c] });
        items = [...next];
        pending = null;
        return swapped(i, c);
      }
      pending = changed.length === 1 ? { at: c, before: items[c], after: next[c], step } : null;
      for (const i of changed) exec({ type: "Set", id: ids[i], value: next[i] });
      items = [...next];
      return { changed, message: changed.slice(0, 3).map((i) => `${label}[${i}] = ${next[i]}`).join(", ") };
    }

    let head = 0;
    while (head < Math.min(items.length, next.length) && items[head] === next[head]) head++;
    let tail = 0;
    while (tail < Math.min(items.length, next.length) - head && items.at(-1 - tail) === next.at(-1 - tail)) tail++;
    for (let k = items.length - head - tail; k > 0; k--) {
      exec({ type: "Delete", id: ids[head] });
      ids.splice(head, 1);
    }
    const added = next.slice(head, next.length - tail);
    added.forEach((value, k) => {
      const id = `n${nextId++}`;
      exec({ type: "Insert", id, value, atIndex: head + k });
      ids.splice(head + k, 0, id);
    });
    items = [...next];
    pending = null;
    return {
      changed: added.map((_, k) => head + k),
      message: added.length ? `Add ${added.slice(0, 3).join(", ")} to ${label}` : `Remove from ${label}`,
    };
  };

  const describeFlow = (prev: TraceRecord, next: TraceRecord): string => {
    if (next.stack.length > prev.stack.length) return `Call ${callLabel(next.stack.at(-1)!)}`;
    if (next.stack.length < prev.stack.length) {
      const fn = prev.stack.at(-1)!.fn;
      const value = next.returns.find(([name]) => name === fn)?.[1];
      return `Return from ${shortName(fn)}${value === undefined ? "" : ` → ${text(value)}`}`;
    }
    const before = visible(prev);
    const changes = nodeChanges(prev.heap ?? {}, next.heap ?? {});
    for (const [name, v] of visible(next)) {
      if (JSON.stringify(before.get(name)) === JSON.stringify(v)) continue;
      const s = shape(v, next.mem);
      if (s?.kind === "scalar") changes.push(`${name} = ${s.value}`);
      else if (s?.kind === "node") changes.push(`${name} = ${s.label}`);
      else if (s?.kind === "map" || s?.kind === "set") changes.push(`${name} updated`);
      else if (s?.kind === "seq" && s.as) {
        const old = shape(before.get(name), prev.mem);
        const was = old?.kind === "seq" ? old.items : [];
        const pushed = extra(was, s.items);
        const popped = extra(s.items, was);
        if (pushed.length) changes.push(`push ${pushed.slice(0, 3).join(", ")} to ${name}`);
        if (popped.length) changes.push(`pop ${popped.slice(0, 3).join(", ")} from ${name}`);
      }
    }
    return changes.slice(0, 3).join(", ") || (rawLines[prev.line - 1] ?? "").trim();
  };

  const steps: Step[] = [];
  const push = (fields: Omit<Parameters<StepBuilder["build"]>[0], "collection" | "stats">) => {
    const step = builder.build({ ...fields, collection, stats });
    step.arrayName = primary ?? undefined;
    steps.push(step);
  };

  for (let n = 0; n + 1 < records.length; n++) {
    const prev = records[n];
    const next = records[n + 1];
    tree.update(next);
    const before = visible(prev);
    const after = visible(next);
    const line = lines[prev.line - 1] ?? "";

    const highlight: { targetId: string; kind: HighlightKind }[] = [];
    const pointers: { label: string; targetId: string }[] = [];
    const lit = new Set<string>();
    const light = (targetId: string | undefined, kind: HighlightKind, label?: string) => {
      if (!targetId || lit.has(targetId)) return;
      lit.add(targetId);
      highlight.push({ targetId, kind });
      if (label) pointers.push({ label, targetId });
    };

    const isPrimary = (name: string) => {
      const v = before.get(name);
      return name === primary || (v !== undefined && v !== null && isObject(v) && v.$ref === "av_arr");
    };
    const compared = accesses(comparisons(line), before);
    const comparedPrimary = compared.filter((a) => a.j === undefined && isPrimary(a.name) && a.i >= 0 && a.i < ids.length);
    const comparedIds = comparedPrimary.map((a) => ({ ...a, id: ids[a.i] }));

    const found = primary ? primaryItems(next, primary) : null;
    const change = found && live ? applyPrimary(found, n) : null;
    if (found && !live) {
      ({ collection, executor } = holding(found)); // declared, not inserted one by one
      live = true;
    }

    let action: StepAction | undefined;
    let message = "";

    if (change) {
      const kind: HighlightKind = change.swapped ? "swap" : "active";
      for (const i of change.changed) light(ids[i], kind, `[${i}]`);
      message = change.message;
      if (change.swapped) action = { type: "Swap", a: ids[change.swapped[0]], b: ids[change.swapped[1]] };
      else if (change.changed.length) action = { type: "Set", id: ids[change.changed[0]], value: items[change.changed[0]] };
    }

    if (compared.length) {
      const [a, b] = comparedIds;
      if (a) exec({ type: "Compare", aId: a.id, bId: (b ?? a).id });
      else if (compared.some((c) => c.j !== undefined || before.has(c.name))) stats.recordCompare();
      for (const c of comparedIds) light(c.id, "compare", `[${c.i}]`);
      if (a && !action) action = { type: "Compare", a: a.id, b: (b ?? a).id };
      if (!message) {
        const shown = comparedIds.slice(0, 2).map((c) => `${c.name}[${c.i}]=${items[ids.indexOf(c.id)]}`);
        if (shown.length) message = `Compare ${shown.join(" with ")}`;
      }
    }

    // matrix cells: the ones that changed, else the ones the line touches
    for (const [name, v] of after) {
      const now = shape(v, next.mem);
      const old = shape(before.get(name), prev.mem);
      if (now?.kind !== "matrix" || old?.kind !== "matrix") continue;
      now.rows.forEach((row, r) => row.forEach((value, c) => {
        if (old.rows[r]?.[c] === value) return;
        light(`${name}_${r}_${c}`, "active");
        message ||= `${name}[${r}][${c}] = ${value}`;
      }));
    }
    for (const a of accesses(line, before)) {
      if (a.j !== undefined) light(`${a.name}_${a.i}_${a.j}`, compared.length ? "compare" : "active");
      else if (isPrimary(a.name)) light(ids[a.i], "active", `[${a.i}]`);
    }

    // index variables and element pointers as labelled chips
    for (const [name, v] of after) {
      if (typeof v === "number" && Number.isInteger(v) && indexNames.has(name) && ids[v]) {
        pointers.push({ label: name, targetId: ids[v] });
      } else if (v !== null && isObject(v) && v.$ref === "av_arr" && Number(v.$off) > 0 && ids[Number(v.$off)]) {
        pointers.push({ label: name, targetId: ids[Number(v.$off)] });
      }
    }

    // the frame that stayed put ran `prev.line`; keep the stack in step with the editor
    const callStack = callStackOf(next);
    if (next.stack.length === prev.stack.length) {
      callStack[callStack.length - 1] = { ...callStack[callStack.length - 1], line: prev.line };
    }

    const a0 = highlight[0]?.targetId ?? "n0";
    push({
      action: action ?? { type: "Compare", a: a0, b: highlight[1]?.targetId ?? a0 },
      lineRef: { line: prev.line },
      pointers,
      highlight,
      message: message || describeFlow(prev, next),
      variables: stateOf(next),
      callStack,
      viz: vizOf(after),
    });
  }

  const last = records.at(-1);
  if (last) {
    const returns = [...last.returns, ...trace.returns];
    tree.finish(trace.returns);
    const done = trace.status === "done";
    const value = returns.filter(([fn]) => fn === trace.entry).at(-1)?.[1];
    const result = value !== undefined && trace.entry !== "main"
      ? returned(value, last.heap ?? {})
      : primary ? `[${items.join(", ")}]` : null;
    const message = done ? (result === null ? "Finished" : `Result: ${result}`) : `Stopped: ${trace.status}`;
    const variables = stateOf(last);
    // point out the node the function handed back
    const node = value !== undefined && value !== null && isObject(value) ? String(value.$node) : "";
    if (last.heap?.[node]) {
      const { pointers } = variables.__nodes__ as { pointers: Record<string, string[]> };
      (pointers[node] ??= []).push("return");
    }
    push({
      action: done ? { type: "Compare", a: "n0", b: "n0" } : { type: "ErrorOccurred", message, code: "TRACE" },
      lineRef: { line: last.line },
      message,
      variables,
      callStack: callStackOf(last),
      viz: vizOf(visible(last)),
    });
  }

  return { steps, primaryArray: primary, findings, uses: structures(shots) };
}

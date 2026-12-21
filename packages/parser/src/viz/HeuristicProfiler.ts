import type { VizProfile } from "./VizProfile";
import { emptyProfile } from "./VizProfile";
import type { Program, Stmt, Expr, VarDeclStmt } from "../ast/ASTNode";

export interface StaticFacts {
  intVars: string[]; // declared int/size_t index vars
  subscripts: { array: string; indexVar: string }[]; // arr[x] pairs seen in AST
  counterMaps: string[]; // maps only written via ++ / += 1
  readOnlyPreloopMaps: string[]; // built before main loop from a param, then only read
  hashSets: string[];
  mapLikeNames: string[]; // all map/set var names
  scalarNames: string[]; // int/long/double scalars
  matrixParams: { name: string; rows: number; cols: number; uniform: boolean }[];
}

// ── Step 1: cheapest StaticFacts collector ──────────────────────────────────
// Everything below is derivable purely from the typed AST (VarDeclStmt/Param
// typeSpec + IndexExpr/AssignExpr/PostfixExpr shapes) — no interpreter run
// needed, so we walk the parsed Program directly. The one exception is
// matrixParams' rows/cols/uniform: a `vector<vector<T>>` *parameter* has no
// literal shape in source (its data arrives at interpret time), so those are
// supplied by the caller from the same matrixOverrides the interpreter
// already resolves at interpret() start (cheapest available source — no
// re-parsing, no duplicate shape inference).
export function collectFacts(
  program: Program,
  matrixOverrides?: Record<string, number[][]>
): StaticFacts {
  const intVars = new Set<string>();
  const subscripts: { array: string; indexVar: string }[] = [];
  const hashSets = new Set<string>();
  const mapLikeNames = new Set<string>();
  const scalarNames = new Set<string>();
  const matrixParamNames = new Set<string>();
  // per-map write classification for the counterMaps rule
  const mapIncrementWrite = new Set<string>();
  const mapOtherWrite = new Set<string>();

  const addDeclarator = (typeSpec: VarDeclStmt["typeSpec"], name: string) => {
    if (typeSpec.isMatrix) {
      matrixParamNames.add(name);
      return;
    }
    if (typeSpec.isMap) {
      mapLikeNames.add(name);
      if ((typeSpec.typeName ?? "").includes("set")) hashSets.add(name);
      return;
    }
    if (typeSpec.isVector) return; // arrays handled via subscripts, not int/scalar vars
    if (typeSpec.base === "int") intVars.add(name);
    if (["int", "long", "double"].includes(typeSpec.base)) scalarNames.add(name);
  };

  const noteMapWrite = (target: Expr) => {
    if (target.kind !== "IndexExpr" || target.object.kind !== "Identifier") return;
    const map = target.object.name;
    if (!mapLikeNames.has(map)) return; // only relevant for declared maps (not sets)
    mapIncrementWrite.add(map);
  };
  const noteMapOtherWrite = (target: Expr) => {
    if (target.kind !== "IndexExpr" || target.object.kind !== "Identifier") return;
    const map = target.object.name;
    if (!mapLikeNames.has(map)) return;
    mapOtherWrite.add(map);
  };

  const walkExpr = (e: Expr): void => {
    switch (e.kind) {
      case "IndexExpr":
        if (e.object.kind === "Identifier" && e.index.kind === "Identifier") {
          subscripts.push({ array: e.object.name, indexVar: e.index.name });
        }
        walkExpr(e.object);
        walkExpr(e.index);
        return;
      case "BinaryExpr":
        walkExpr(e.left);
        walkExpr(e.right);
        return;
      case "UnaryExpr":
        if (e.op === "++" && e.operand.kind === "IndexExpr") noteMapWrite(e.operand);
        walkExpr(e.operand);
        return;
      case "PostfixExpr":
        if (e.op === "++" && e.operand.kind === "IndexExpr") noteMapWrite(e.operand);
        walkExpr(e.operand);
        return;
      case "AssignExpr":
        if (e.op === "+=" && e.value.kind === "NumLiteral" && e.value.value === 1) {
          noteMapWrite(e.target);
        } else if (e.target.kind === "IndexExpr") {
          noteMapOtherWrite(e.target);
        }
        walkExpr(e.target);
        walkExpr(e.value);
        return;
      case "CallExpr":
        walkExpr(e.callee);
        e.args.forEach(walkExpr);
        return;
      case "MemberExpr":
        walkExpr(e.object);
        return;
      case "TernaryExpr":
        walkExpr(e.condition);
        walkExpr(e.consequent);
        walkExpr(e.alternate);
        return;
      case "InitListExpr":
        e.items.forEach(walkExpr);
        return;
      case "LambdaExpr":
        walkStmt(e.body);
        return;
      default:
        return; // NumLiteral / BoolLiteral / NullLiteral / StringLiteral / Identifier
    }
  };

  const walkStmt = (s: Stmt): void => {
    switch (s.kind) {
      case "VarDeclStmt":
        for (const d of s.declarators) {
          addDeclarator(s.typeSpec, d.name);
          if (d.init && !Array.isArray(d.init)) walkExpr(d.init);
          if (Array.isArray(d.init)) d.init.forEach(walkExpr);
          d.ctorArgs?.forEach(walkExpr);
        }
        return;
      case "ExprStmt":
        walkExpr(s.expr);
        return;
      case "BlockStmt":
        s.body.forEach(walkStmt);
        return;
      case "IfStmt":
        walkExpr(s.condition);
        walkStmt(s.consequent);
        if (s.alternate) walkStmt(s.alternate);
        return;
      case "ForStmt":
        if (s.init) walkStmt(s.init);
        if (s.condition) walkExpr(s.condition);
        if (s.update) walkExpr(s.update);
        walkStmt(s.body);
        return;
      case "RangeForStmt":
        walkExpr(s.container);
        walkStmt(s.body);
        return;
      case "WhileStmt":
        walkExpr(s.condition);
        walkStmt(s.body);
        return;
      case "DoWhileStmt":
        walkStmt(s.body);
        walkExpr(s.condition);
        return;
      case "ReturnStmt":
        if (s.value) walkExpr(s.value);
        return;
      default:
        return; // BreakStmt / ContinueStmt
    }
  };

  for (const fn of program.functions) {
    for (const p of fn.params) {
      if (!p.name) continue;
      addDeclarator(p.typeSpec, p.name);
    }
    walkStmt(fn.body);
  }
  for (const g of program.globals) {
    for (const d of g.declarators) addDeclarator(g.typeSpec, d.name);
  }

  const counterMaps = [...mapIncrementWrite].filter((m) => !mapOtherWrite.has(m));

  // readOnlyPreloopMaps: rule 3's "populated before the main loop from a
  // param, then only read" case is a narrow two-map pattern. A map only
  // qualifies when it's touched at exactly one *top-level* statement of the
  // function body, that statement is a `for (x : param) map[x]++` over one
  // of the function's own params, nothing touches the map earlier, and some
  // other counterMap starts later (order: preload, then count).
  // ponytail: still a syntactic heuristic (no real data-flow/CFG), just
  // scoped to top-level statement order instead of "anywhere in the
  // function" — upgrade to real statement-order tracking across nested
  // blocks if false positives show up on real code.
  const collectIncrements = (e: Expr, into: Set<string>): void => {
    if ((e.kind === "PostfixExpr" || e.kind === "UnaryExpr") && e.op === "++" && e.operand.kind === "IndexExpr") {
      const t = e.operand;
      if (t.object.kind === "Identifier") into.add(t.object.name);
    }
  };
  const collectIncrementsInStmt = (st: Stmt, into: Set<string>): void => {
    if (st.kind === "ExprStmt") collectIncrements(st.expr, into);
    else if (st.kind === "BlockStmt") st.body.forEach((c) => collectIncrementsInStmt(c, into));
    else if (st.kind === "IfStmt") {
      collectIncrementsInStmt(st.consequent, into);
      if (st.alternate) collectIncrementsInStmt(st.alternate, into);
    } else if (
      st.kind === "ForStmt" ||
      st.kind === "WhileStmt" ||
      st.kind === "DoWhileStmt" ||
      st.kind === "RangeForStmt"
    ) {
      collectIncrementsInStmt(st.body, into);
    }
  };

  const readOnlyPreloopMaps: string[] = [];
  for (const fn of program.functions) {
    const paramNames = new Set(fn.params.map((p) => p.name).filter((n): n is string => !!n));
    const topLevel: Stmt[] = fn.body.kind === "BlockStmt" ? fn.body.body : [fn.body];

    const firstTouchIndex = new Map<string, number>(); // first top-level stmt touching a map (for "later counter" ordering)
    const touchIndices = new Map<string, Set<number>>(); // ALL top-level stmt indices that increment a map
    const preloadCandidateIndex = new Map<string, number>(); // top-level RangeForStmt-over-param preload site
    const ambiguousPreloadMaps = new Set<string>(); // qualifies as preload candidate at >1 top-level site

    topLevel.forEach((st, idx) => {
      const touched = new Set<string>();
      collectIncrementsInStmt(st, touched); // increments are enough to mark "touched" for ordering
      for (const m of touched) {
        if (!firstTouchIndex.has(m)) firstTouchIndex.set(m, idx);
        if (!touchIndices.has(m)) touchIndices.set(m, new Set());
        touchIndices.get(m)!.add(idx);
      }

      if (st.kind === "RangeForStmt" && st.container.kind === "Identifier" && paramNames.has(st.container.name)) {
        const incrementsHere = new Set<string>();
        collectIncrementsInStmt(st.body, incrementsHere);
        for (const m of incrementsHere) {
          if (preloadCandidateIndex.has(m)) ambiguousPreloadMaps.add(m);
          else preloadCandidateIndex.set(m, idx);
        }
      }
    });

    for (const [map, preloadIdx] of preloadCandidateIndex) {
      if (ambiguousPreloadMaps.has(map)) continue; // multiple top-level sites, ambiguous
      if (!counterMaps.includes(map)) continue;
      const sites = touchIndices.get(map);
      if (!sites || sites.size !== 1 || !sites.has(preloadIdx)) continue; // touched at >1 site, or the one site isn't the preload
      const hasLaterCounter = [...firstTouchIndex].some(
        ([other, idx]) => other !== map && counterMaps.includes(other) && idx > preloadIdx
      );
      if (hasLaterCounter) readOnlyPreloopMaps.push(map);
    }
  }

  const matrixParams = [...matrixParamNames].map((name) => {
    const rows = matrixOverrides?.[name];
    if (!rows || rows.length === 0) return { name, rows: 0, cols: 0, uniform: false };
    const cols = rows[0].length;
    const uniform = rows.every((r) => r.length === cols);
    return { name, rows: rows.length, cols, uniform };
  });

  return {
    intVars: [...intVars],
    subscripts,
    counterMaps,
    readOnlyPreloopMaps,
    hashSets: [...hashSets],
    mapLikeNames: [...mapLikeNames],
    scalarNames: [...scalarNames],
    matrixParams,
  };
}

// ── Step 2: buildProfile ─────────────────────────────────────────────────────

const WINDOW_CANDIDATES: [string, string][] = [
  ["left", "right"],
  ["l", "r"],
  ["lo", "hi"],
  ["start", "end"],
];

function detectWindow(facts: StaticFacts): { left: string; right: string } | undefined {
  const matches: { left: string; right: string }[] = [];
  for (const [left, right] of WINDOW_CANDIDATES) {
    if (!facts.intVars.includes(left) || !facts.intVars.includes(right)) continue;
    const leftArrays = new Set(facts.subscripts.filter((s) => s.indexVar === left).map((s) => s.array));
    const rightArrays = new Set(facts.subscripts.filter((s) => s.indexVar === right).map((s) => s.array));
    const shared = [...leftArrays].some((a) => rightArrays.has(a));
    if (shared) matches.push({ left, right });
  }
  return matches.length === 1 ? matches[0] : undefined;
}

function detectFreqMaps(facts: StaticFacts): { map: string; need?: string }[] {
  if (facts.counterMaps.length === 2 && facts.readOnlyPreloopMaps.length === 1) {
    const [need] = facts.readOnlyPreloopMaps;
    const other = facts.counterMaps.find((m) => m !== need);
    if (other) return [{ map: other, need }];
  }
  return facts.counterMaps.map((map) => ({ map }));
}

function detectSets(facts: StaticFacts, freqMaps: { map: string; need?: string }[]): string[] {
  const excluded = new Set<string>(freqMaps.flatMap((f) => [f.map, f.need].filter((x): x is string => !!x)));
  const named = facts.mapLikeNames.filter((n) => /^(seen|visited|used)$/i.test(n));
  return [...new Set([...facts.hashSets, ...named])].filter((n) => !excluded.has(n));
}

const AGGREGATE_NAMES = new Set(["best", "res", "result", "count", "ans"]);

function detectAggregates(facts: StaticFacts): string[] {
  // `minIdx` is a position, not a result
  return facts.scalarNames.filter(
    (n) => (/^(max|min)/i.test(n) && !/(Idx|Index|Pos)$/i.test(n)) || AGGREGATE_NAMES.has(n.toLowerCase())
  );
}

function detectBoards(facts: StaticFacts): { name: string; boxSize?: number }[] {
  return facts.matrixParams
    .filter((m) => m.uniform && m.rows >= 3)
    .map((m) => ({ name: m.name, boxSize: m.rows === 9 && m.cols === 9 ? 3 : undefined }));
}

export function buildProfile(facts: StaticFacts, annotations: Partial<VizProfile>): VizProfile {
  const profile = emptyProfile();
  if (annotations.off) {
    profile.off = true;
    return profile;
  }

  profile.window = annotations.window ?? detectWindow(facts);
  profile.freqMaps = annotations.freqMaps ?? detectFreqMaps(facts);
  profile.sets = annotations.sets ?? detectSets(facts, profile.freqMaps);
  profile.charts = annotations.charts ?? [];
  profile.boards = annotations.boards ?? detectBoards(facts);
  profile.aggregates = annotations.aggregates ?? detectAggregates(facts);

  // pointerRoles: window (heuristic or annotated) seeds left/right, the
  // slow/fast heuristic adds those two, then an explicit @viz pointer
  // annotation wins per-variable on top of both.
  if (profile.window) {
    profile.pointerRoles[profile.window.left] = "left";
    profile.pointerRoles[profile.window.right] = "right";
  }
  for (const v of facts.intVars) {
    if (v === "slow" || v === "fast") profile.pointerRoles[v] = v;
  }
  if (annotations.pointerRoles) Object.assign(profile.pointerRoles, annotations.pointerRoles);

  return profile;
}

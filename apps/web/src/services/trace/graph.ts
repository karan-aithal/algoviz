// Reads an adjacency list or matrix out of traced values, with what the program
// is doing to it: visited nodes, the node in hand, distances.
import { EDGE_LIST, type TraceValue } from "./types";

export interface GraphNode2D {
  id: string;
  visited: boolean;
  /** variables holding this node right now */
  names: string[];
  /** distance so far, when the program keeps one */
  note?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  weight?: string;
  /** the same edge goes both ways: draw one line without an arrow */
  both: boolean;
  /** a different edge goes back: curve the two apart */
  paired: boolean;
  /** between the node in hand and the neighbour in hand */
  active: boolean;
}

export interface GraphData {
  name: string;
  nodes: GraphNode2D[];
  edges: GraphEdge[];
}

/** Larger ones are unreadable as a drawing and stay a grid. */
const MAX_NODES = 50;

const VISITED = /^(visited|vis|seen)$/i;
const DISTANCE = /^(dist|distance)$/i;
const FROM = /^(u|node|cur|curr)$/;
const TO = /^(v|neighbor|neighbour|nei|nb|next|to)$/;
const HELD = /^(u|v|node|cur|curr|src|source|start|neighbor|neighbour|nei|nb|next|to)$/;

type Mem = Record<string, TraceValue>;
type Link = { to: string; weight?: string };
type Tagged = { [key: string]: TraceValue };

const tagged = (v: TraceValue | undefined): v is Tagged =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isKey = (v: unknown): v is number | string => typeof v === "number" || typeof v === "string";

/** Follows a pointer to the start of a known array (`int graph[V][V]` parameters). */
const resolve = (v: TraceValue | undefined, mem: Mem) =>
  tagged(v) && "$ref" in v && v.$off === 0 ? mem[String(v.$ref)] : v;

/** The elements of a vector, list, deque or set. */
function elements(v: TraceValue): TraceValue[] | null {
  if (Array.isArray(v)) return v;
  if (tagged(v) && "$items" in v) return v.$items as TraceValue[];
  if (tagged(v) && "$set" in v) return v.$set as TraceValue[];
  return null;
}

/** One neighbour: `2`, or `{first: 2, second: 7}` for a weighted edge. */
function link(v: TraceValue): Link | null {
  if (isKey(v)) return { to: String(v) };
  if (tagged(v) && isKey(v.first) && isKey(v.second)) return { to: String(v.first), weight: String(v.second) };
  return null;
}

function adjacency(value: TraceValue): Map<string, Link[]> | null {
  let rows: [string, TraceValue][];
  if (tagged(value) && "$map" in value) {
    rows = (value.$map as TraceValue[][]).map(([key, row]) => [String(key), row]);
  } else {
    const list = elements(value);
    if (!list) return null;
    rows = list.map((row, i) => [String(i), row]);
  }

  const n = rows.length;
  const cells = rows.map(([, row]) => elements(row));
  if (cells.some((row) => row === null)) return null;
  // n rows of n numbers is a matrix: a list row that long would name every node
  if (n > 1 && Array.isArray(value) && cells.every((row) => row!.length === n && row!.every((x) => typeof x === "number"))) {
    const weighted = cells.some((row) => row!.some((x) => x !== 0 && x !== 1));
    return new Map(cells.map((row, i) => [
      String(i),
      row!.flatMap((x, j) => (x === 0 || i === j ? [] : [{ to: String(j), weight: weighted ? String(x) : undefined }])),
    ]));
  }

  const links = cells.map((row) => row!.map(link));
  if (links.some((row) => row.includes(null))) return null;
  const graph = new Map(rows.map(([key], i) => [key, links[i] as Link[]]));
  // `vector<int> adj[1000]` for five nodes: drop the unused tail
  if (graph.size > MAX_NODES) {
    const used = new Set([...graph].flatMap(([from, to]) => (to.length ? [from, ...to.map((l) => l.to)] : [])));
    for (const key of graph.keys()) if (!used.has(key)) graph.delete(key);
  }
  return graph;
}

function edgeList(value: TraceValue): Map<string, Link[]> | null {
  const rows = elements(value)?.map(elements);
  const width = rows?.[0]?.length;
  if (!rows || (width !== 2 && width !== 3)) return null;
  if (!rows.every((row) => row?.length === width && row.every((x) => typeof x === "number"))) return null;
  const graph = new Map<string, Link[]>();
  for (const row of rows) {
    const [from, to, weight] = row!.map(String);
    graph.set(from, [...(graph.get(from) ?? []), { to, weight }]);
  }
  return graph;
}

/** Null when `value` does not read as a graph, or is too big to draw. */
export function buildGraph(name: string, value: TraceValue, vars: Map<string, TraceValue>, mem: Mem): GraphData | null {
  const resolved = resolve(value, mem) ?? null;
  // under these names a list may still be an adjacency list
  const graph = (EDGE_LIST.test(name) ? edgeList(resolved) : null) ?? adjacency(resolved);
  if (!graph) return null;
  const ids = new Set(graph.keys());
  for (const links of graph.values()) for (const l of links) ids.add(l.to);
  if (!ids.size || ids.size > MAX_NODES) return null;

  const visited = new Set<string>();
  const notes = new Map<string, string>();
  const held = new Map<string, string[]>();
  let from: string | undefined;
  let to: string | undefined;
  for (const [variable, raw] of vars) {
    const v = resolve(raw, mem);
    if (v === undefined || v === null) continue;
    if (VISITED.test(variable)) {
      if (tagged(v) && "$set" in v) for (const x of v.$set as TraceValue[]) visited.add(String(x));
      else if (tagged(v) && "$map" in v) for (const [k, x] of v.$map as TraceValue[][]) { if (x) visited.add(String(k)); }
      else if (Array.isArray(v)) v.forEach((x, i) => { if (x) visited.add(String(i)); });
    } else if (DISTANCE.test(variable)) {
      const pairs = tagged(v) && "$map" in v ? (v.$map as TraceValue[][]) : Array.isArray(v) ? v.map((x, i) => [i, x]) : [];
      // INT_MAX and friends mean "not reached"
      for (const [k, x] of pairs) if (typeof x === "number") notes.set(String(k), Math.abs(x) >= 1e9 ? "∞" : String(x));
    } else if (HELD.test(variable) && isKey(v) && ids.has(String(v))) {
      const id = String(v);
      held.set(id, [...(held.get(id) ?? []), variable]);
      if (FROM.test(variable)) from = id;
      if (TO.test(variable)) to = id;
    }
  }

  const order = [...ids].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const has = (a: string, b: string, weight?: string) => !!graph.get(a)?.some((l) => l.to === b && l.weight === weight);
  const edges = new Map<string, GraphEdge>();
  for (const [a, links] of graph) {
    for (const { to: b, weight } of links) {
      const both = a !== b && has(b, a, weight);
      // a two-way edge is listed from both ends; keep one
      const key = both ? `${[a, b].sort().join(" ")} ${weight}` : `${a}>${b} ${weight}`;
      if (edges.has(key)) continue;
      edges.set(key, {
        from: a, to: b, weight, both,
        paired: !both && a !== b && !!graph.get(b)?.some((l) => l.to === a),
        active: (a === from && b === to) || (both && b === from && a === to),
      });
    }
  }

  return {
    name,
    nodes: order.map((id) => ({ id, visited: visited.has(id), names: held.get(id) ?? [], note: notes.get(id) })),
    edges: [...edges.values()],
  };
}

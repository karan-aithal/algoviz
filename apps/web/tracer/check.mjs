// End-to-end check of the tracer and projector. Needs g++, gdb and bwrap.
// Run from apps/web: node tracer/check.mjs
import fs, { readFileSync } from "node:fs";
import { EventEmitter } from "node:events";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

// Nothing here needs file watching, and Vite still starts a watcher despite
// `watch: null`, which crashes (EMFILE) on a machine out of inotify instances.
fs.watch = () => Object.assign(new EventEmitter(), { close() {}, ref() { return this; }, unref() { return this; } });
syncBuiltinESMExports();

const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ root, server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", logLevel: "error" });
const { runTrace, allowed } = await server.ssrLoadModule("/tracer/plugin.ts");
const { toCompileResult } = await server.ssrLoadModule("/src/services/trace/visualize.ts");

const INPUT = [5, 2, 8, 1, 9, 3];
let failures = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  " + detail : ""}`);
};

async function run(source, inputs = {}) {
  const started = Date.now();
  const trace = await runTrace(source, { array: INPUT, ...inputs });
  const result = toCompileResult(source, trace, INPUT.map((value, i) => ({ id: `n${i}`, value })));
  return { trace, result, ms: Date.now() - started };
}

const values = (step) => step.dsSnapshot.entries.map((e) => e.value);
const lastMessage = (result) => result.steps?.at(-1)?.message ?? result.errors[0]?.message;

/** Every step must show exactly what gdb saw in memory after that line. */
function mismatches(source, { trace, result }) {
  const lines = source.split("\n");
  let bad = 0;
  result.steps.forEach((step, n) => {
    const record = trace.records[Math.min(n + 1, trace.records.length - 1)];
    const memory = record.mem.av_arr;
    if (Array.isArray(memory) && record.stack[0].args.length && step.dsSnapshot.entries.length === memory.length) {
      const own = record.stack[0].vars[trace.primaryArray];
      const want = Array.isArray(own) ? own : memory;
      if (JSON.stringify(values(step)) !== JSON.stringify(want)) bad++;
    }
    if (new Set(step.dsSnapshot.entries.map((e) => e.id)).size !== step.dsSnapshot.entries.length) bad++;
    if (!lines[step.lineRef.line - 1]?.trim()) bad++;
  });
  return bad;
}

// ── Built-ins ────────────────────────────────────────────────────────────────
const store = readFileSync(root + "src/store/useFileStore.ts", "utf8");
const builtins = [...store.matchAll(/const (\w+)_CPP = `([\s\S]*?)`;/g)].map((m) => [m[1], m[2]]);
check("found 15 built-ins", builtins.length === 15, String(builtins.length));

const SORTED = "Result: [1, 2, 3, 5, 8, 9]";
// last message, then what the renderer is asked to draw beside the array
const EXPECT = {
  BUBBLE_SORT: [SORTED],
  SELECTION_SORT: [SORTED],
  INSERTION_SORT: [SORTED],
  QUICK_SORT: [SORTED],
  MERGE_SORT: [SORTED],
  LINEAR_SEARCH: ["Result: 3", "header:arr · target = 1", "role:i"],
  TWO_SUM: ["Result: [0, 1]", "header:nums · target = 7", "set:seen"],
  DEDUP: ["Result: [5, 2, 8, 1, 9, 3]", "set:seen"],
  LONGEST_CONSECUTIVE: ["Result: 3", "set:set", "agg:best"],
  INTERSECTION: ["Result: []", "set:setA"],
  TOP_K_FREQUENT: ["Result: [3, 9]", "freqmap:counts"],
  // bucket order is libstdc++'s unordered_map order
  GROUP_ANAGRAMS: ["Result: [[3], [9], [1], [8], [2], [5]]"],
  SLIDING_WINDOW: ["Result: 6", "set:window", "agg:maxLen", "region", "role:left", "role:right"],
  BINARY_SEARCH: ["Result: 3", "header:nums · target = 5", "region", "role:left", "role:right", "role:mid"],
  KADANE: ["Result: 28", "agg:maxSum", "role:i"],
};

function drawn(steps) {
  const found = new Set();
  for (const { viz } of steps) {
    for (const w of viz?.widgets ?? []) found.add(`${w.kind}:${w.target}`);
    for (const name of Object.keys(viz?.aggregates ?? {})) found.add(`agg:${name}`);
    for (const name of Object.keys(viz?.pointerRoles ?? {})) found.add(`role:${name}`);
    if (viz?.regions?.length) found.add("region");
    if (viz?.headerText) found.add(`header:${viz.headerText}`);
  }
  return [...found].sort();
}

const inspector = readFileSync(root + "src/components/layout/InspectorPanel.tsx", "utf8");

for (const [name, source] of builtins) {
  const out = await run(source);
  const { result, trace } = out;
  if (!result.ok) {
    check(name, false, result.errors.map((e) => e.message).join("; ").slice(0, 200));
    continue;
  }
  const bad = mismatches(source, out);
  check(name, trace.status === "done" && bad === 0,
    `${out.ms}ms steps=${result.steps.length} cmp=${result.steps.at(-1).runningStats.comparisons} swaps=${result.steps.at(-1).runningStats.swaps} ${lastMessage(result)}${bad ? ` MISMATCH=${bad}` : ""} ${trace.status}`);
  const [want, ...extras] = EXPECT[name] ?? [];
  check(`${name} result`, lastMessage(result) === want, lastMessage(result));
  const got = drawn(result.steps);
  check(`${name} widgets`, JSON.stringify(got) === JSON.stringify(extras.sort()), JSON.stringify(got));
  check(`${name} inspector text`, new RegExp(`^  ${result.algorithmName}: \\{`, "m").test(inspector), result.algorithmName);
}

// inputs where an empty or trivial answer would not do
for (const [name, array, want] of [
  ["INTERSECTION", [1, 2, 3, 2, 3, 4], "Result: [2, 3]"],
  ["TOP_K_FREQUENT", [4, 4, 4, 7, 7, 1], "Result: [4, 7]"],
  ["DEDUP", [2, 2, 3], "Result: [2, 2, 3]"],
  ["SLIDING_WINDOW", [1, 2, 1, 3, 2], "Result: 3"],
  ["BINARY_SEARCH", [9, 4, 7], "Result: 1"],
]) {
  const { result } = await run(builtins.find(([n]) => n === name)[1], { array });
  check(`${name} on ${array}`, lastMessage(result) === want, lastMessage(result));
}

// ── Other program shapes ─────────────────────────────────────────────────────
let out = await run(`class Solution {
public:
  vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); i++) {
      if (seen.count(target - nums[i])) return {seen[target - nums[i]], i};
      seen[nums[i]] = i;
    }
    return {};
  }
};
`, { array: [2, 7, 11, 15], values: { target: [18] } });
check("class Solution", out.result.ok && lastMessage(out.result) === "Result: [1, 2]", lastMessage(out.result));
check("class Solution inputs", out.result.detectedInputs.map((d) => d.name).join() === "target" && out.result.hasArrayInput);

out = await run(`int main() {
  vector<int> v = {5, 2, 8};
  sort(v.begin(), v.end(), [](int a, int b) { return a < b; });
  pair<int, string> p = {1, "one"};
  map<string, vector<int>> m; m["k"].push_back(3);
  set<int> s = {4, 2};
  v.push_back(1);
  swap(v[0], v[1]);
  cout << v[0] << endl;
}
`);
const end = out.result.steps?.at(-1);
check("own main: final array", end && JSON.stringify(values(end)) === "[5,2,8,1]", end && JSON.stringify(values(end)));
// sorting [5,2,8] is itself one exchange, plus the explicit swap
check("own main: stats", end?.runningStats.swaps === 2 && end?.runningStats.inserts === 1, JSON.stringify(end?.runningStats));
check("own main: pair and map", end?.variables.p === "(1, one)" && end?.variables.__hashmaps__.m[0].value === "[3]", JSON.stringify(end?.variables.__hashmaps__));
check("own main: set widget", end?.viz?.widgets.some((w) => w.target === "s" && w.kind === "set"));
check("own main: output", out.result.outputLines.join() === "5", out.result.outputLines.join());

out = await run(`int fib(int n) {
  if (n < 2) return n;
  int a = fib(n - 1);
  int b = fib(n - 2);
  return a + b;
}
`, { values: { n: [4] } });
const tree = out.result.steps?.at(-1).variables.__callTree__;
check("recursion tree", tree?.length === 9 && tree.every((n) => n.done) && tree[0].returnVal === 3, JSON.stringify(tree?.[0]) + ` nodes=${tree?.length}`);

out = await run(`void zero(vector<vector<int>>& g) {
  for (int r = 0; r < g.size(); r++)
    g[r][0] = 0;
}
`, { matrices: { g: [[1, 2], [3, 4], [5, 6]] } });
check("matrix", JSON.stringify(out.result.steps?.at(-1).variables.__matrices__[0].rows) === "[[0,2],[0,4],[0,6]]");

out = await run(`int count(string s) {
  int n = 0;
  for (char c : s) if (c == 'a') n++;
  return n;
}
`, { strings: { s: 'banana "\\ é' } });
check("string input", lastMessage(out.result) === "Result: 3", lastMessage(out.result));

const joined = `int total(const vector<string>& words) {
  int n = words.size() * 100;
  for (auto& w : words) n += w.size();
  return n;
}
`;
out = await run(joined, { strings: { words: '1 1\n\n"b\\\n' } });
check("vector<string> input, one string per line",
  lastMessage(out.result) === "Result: 306" && out.result.detectedInputs[0].multiline === true, lastMessage(out.result));
out = await run(joined);
const cities = await run(`int cities(int n, vector<vector<int>> roads) {
  return n * 10 + roads.size();
}
`, { values: { n: [2] }, matrices: { roads: [[1, 2, 5], [1, 2, 7], [2, 1, 9]] } });
check("node count beside an edge list is an input",
  lastMessage(cities.result) === "Result: 23" && cities.result.detectedInputs.some((d) => d.name === "n"), lastMessage(cities.result));
check("empty vector<string> input", lastMessage(out.result) === "Result: 0", lastMessage(out.result));

out = await run(`int main() {
  int a, b;
  cin >> a >> b;
  int c = a + b;
}
`, { strings: { stdin: "4 5" } });
check("cin from stdin field", out.result.steps?.at(-1).variables.c === 9 && out.result.detectedInputs[0].name === "stdin");
check("no empty-input message when stdin is given", !out.result.errors.some((e) => /Input box is empty/.test(e.message)));

out = await run(`int main() {
  int n = 0;
  cin >> n;
  vector<vector<int>> dist(n, vector<int>(2));
  dist[0][0] = 0;
}
`);
check("empty stdin is explained before the crash",
  /Input box is empty/.test(out.result.errors[0]?.message) && out.result.errors[0].line === 3 && /Input box is empty/.test(out.result.outputLines.at(-1)) && /SIGABRT/.test(out.result.errors[1]?.message),
  JSON.stringify(out.result.errors));

out = await run(`int main() {
  string a, b;
  getline(cin, a);
  getline(cin, b);
  int size = b.size();
}
`, { strings: { stdin: "1 1\n1 2 3" } });
check("stdin keeps its lines", out.result.steps?.at(-1).variables.size === 5);

out = await run(`void f(int arr[], int n) {
  for (int i = 0; i < n; i++) {
    if (arr[i] > 4) {
      int twice = arr[i] * 2;
      arr[i] = twice;
    }
  }
}
`);
const atCompare = out.result.steps.filter((s) => s.lineRef.line === 3);
check("no stale loop locals", atCompare.length === 6 && atCompare.filter((s) => s.variables.i > 0 && s.callStack[0].line === 3).every((s) => s.variables.twice === undefined), JSON.stringify(atCompare.map((s) => s.variables.twice ?? null)));
check("stack line matches highlighted line", out.result.steps.slice(0, -1).every((s) => s.callStack.at(-1).line === s.lineRef.line));

out = await run(`int f(int n) {
  if (n < 2) return n;
  int a = n * 2;
  return a;
}
int main() {
  int r = f(1);
  int last = r + 6;
}
`);
check("early return shows no garbage", out.result.steps.every((s) => s.variables.a === undefined), JSON.stringify(out.result.steps.map((s) => s.variables.a ?? null)));
check("last declaration before } is shown", out.result.steps.at(-1).variables.last === 7, String(out.result.steps.at(-1).variables.last));

out = await run(`int main() {
  vector<int> v = {4, 1};
  stack<int> st;
  queue<int> q;
  deque<int> dq;
  priority_queue<int> pq;
  for (int x : v) {
    st.push(x);
    q.push(x);
    dq.push_front(x);
    pq.push(x);
  }
  st.pop();
  st.pop();
}
`);
const shown = out.result.steps?.at(-1).variables.__namedArrays__ ?? [];
const got = Object.fromEntries(shown.map((a) => [a.name, `${a.as ?? "list"}:${a.values}`]));
check("containers keep their kind, emptied ones stay",
  got.st === "stack:" && got.q === "queue:4,1" && got.dq === "deque:1,4" && got.pq === "heap:4,1", JSON.stringify(got));
check("container is not taken for the main array", out.result.primaryArray === "v", out.result.primaryArray);
const said = out.result.steps?.map((s) => s.message) ?? [];
check("push and pop are named", said.includes("push 4 to st") && said.includes("pop 1 from st"), JSON.stringify(said));

const graphOf = (step) => step?.variables.__nodes__;
const linksOf = (graph) => {
  const label = Object.fromEntries(graph.nodes.map((n) => [n.id, n.label]));
  return graph.nodes.map((n) => `${n.label}:${n.links.map(([name, to]) => `${name}=${label[to]}`)}`).join(" ");
};
const namesOf = (graph) =>
  graph.nodes.flatMap((n) => (graph.pointers[n.id] ?? []).map((name) => `${name}=${n.label}`)).sort().join(" ");

out = await run(`struct Node { int val; Node* next; };
int main() {
  Node* head = new Node{1, new Node{2, new Node{3, nullptr}}};
  Node* prev = nullptr;
  while (head) {
    Node* next = head->next;
    head->next = prev;
    prev = head;
    head = next;
  }
}
`);
let graphs = out.result.steps?.map(graphOf).filter(Boolean) ?? [];
const last = graphs.at(-1);
check("list is reversed in place", last && linksOf(graphs[0]) === "1:next=2 2:next=3 3:" && linksOf(last) === "1: 2:next=1 3:next=2",
  last && `${linksOf(graphs[0])} -> ${linksOf(last)}`);
check("list pointers are named, null shown as a value", last && namesOf(last) === "prev=3" && out.result.steps.at(-1).variables.head === "null", last && namesOf(last));
check("relinking is described", out.result.steps.some((s) => s.message.startsWith("2.next = 1")), JSON.stringify(out.result.steps.map((s) => s.message)));

out = await run(`struct Node { int val; Node* left; Node* right; };
Node* insert(Node* root, int value) {
  if (!root) return new Node{value, nullptr, nullptr};
  if (value < root->val) root->left = insert(root->left, value);
  else root->right = insert(root->right, value);
  return root;
}
int main() {
  Node* root = nullptr;
  for (int x : {5, 3, 8}) root = insert(root, x);
  queue<Node*> q;
  q.push(root);
}
`);
let end2 = out.result.steps?.at(-1);
check("binary search tree", end2 && graphOf(end2).nodes.every((n) => n.tree) && linksOf(graphOf(end2)).split(" ").sort().join(" ") === "3: 5:left=3,right=8 8:", end2 && linksOf(graphOf(end2)));
check("queue of nodes shows their values", JSON.stringify(end2?.variables.__namedArrays__) === '[{"name":"q","values":["5"],"as":"queue"}]', JSON.stringify(end2?.variables.__namedArrays__));

out = await run(`struct Node { int val; Node* prev; Node* next; };
int main() {
  Node a{1, nullptr, nullptr};
  Node b{2, &a, nullptr};
  a.next = &b;
  Node* head = &a;
  Node* wild = (Node*)8;
  b.next = head;
}
`);
end2 = out.result.steps?.at(-1);
check("doubly linked cycle is a list, wild pointer survives", end2 && out.trace.status === "done" && graphOf(end2).nodes.every((n) => !n.tree) && linksOf(graphOf(end2)) === "1:next=2 2:prev=1,next=1",
  end2 && linksOf(graphOf(end2)));

out = await run(`int main() {
  list<int> ls = {4, 5};
  vector<deque<int>> g = {{1, 2}, {3, 4}};
  ls.push_front(3);
}
`);
end2 = out.result.steps?.at(-1);
check("std::list is drawn as a list", end2?.variables.__namedArrays__?.find((a) => a.name === "ls")?.as === "list", JSON.stringify(end2?.variables.__namedArrays__));
check("rows of deques are still a grid", JSON.stringify(end2?.variables.__matrices__?.[0]?.rows) === "[[1,2],[3,4]]", JSON.stringify(end2?.variables.__matrices__));

// ── Lists and trees built from the input ─────────────────────────────────────
const LIST = `struct ListNode {
  int val;
  ListNode *next;
  ListNode() : val(0), next(nullptr) {}
  ListNode(int x) : val(x), next(nullptr) {}
};
`;
const TREE = `struct TreeNode {
  int val;
  TreeNode *left;
  TreeNode *right;
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
`;
const failure = (out) => out.result.ok ? lastMessage(out.result) : out.result.errors.map((e) => e.message).join("; ").slice(0, 300);

const reverse = `${LIST}class Solution {
public:
  ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    while (head) {
      ListNode* next = head->next;
      head->next = prev;
      prev = head;
      head = next;
    }
    return prev;
  }
};
`;
out = await run(reverse);
check("list built from the array", lastMessage(out.result) === "Result: [3, 9, 1, 8, 2, 5]", failure(out));
check("list has its own input, not the array box",
  !out.result.hasArrayInput && JSON.stringify(out.result.detectedInputs) === JSON.stringify([{ name: "head", kind: "array", values: INPUT }]),
  JSON.stringify(out.result.detectedInputs));
check("returned node is pointed out", namesOf(graphOf(out.result.steps.at(-1))).includes("return=3"), namesOf(graphOf(out.result.steps.at(-1))));
out = await run(reverse, { values: { head: [1, 2, 3] } });
check("edited list input is used", lastMessage(out.result) === "Result: [3, 2, 1]", failure(out));

out = await run(`${LIST}int length(ListNode* head) {
  int n = 0;
  while (head) { n++; head = head->next; }
  return n;
}
`);
check("walked list stays on screen", out.result.steps?.every((s) => graphOf(s)?.nodes.length === 6) && lastMessage(out.result) === "Result: 6", failure(out));

out = await run(`struct Node { int val; Node* prev; Node* next; };
Node* removeNth(Node* head, int n) {
  Node* cur = head;
  for (int i = 1; i < n; i++) cur = cur->next;
  cur->prev->next = cur->next;
  cur->next->prev = cur->prev;
  return head;
}
`);
check("aggregate doubly linked list, 1-based position", lastMessage(out.result) === "Result: [5, 8, 1, 9, 3]", failure(out));

const depth = `${TREE}int maxDepth(TreeNode* root) {
  if (!root) return 0;
  return 1 + max(maxDepth(root->left), maxDepth(root->right));
}
`;
out = await run(depth);
check("tree built from the array in level order",
  out.result.ok && linksOf(graphOf(out.result.steps[0])).split(" ").sort().join(" ") === "1: 2:left=1,right=9 3: 5:left=2,right=8 8:left=3 9:" && lastMessage(out.result) === "Result: 3",
  out.result.ok ? linksOf(graphOf(out.result.steps[0])) + " " + lastMessage(out.result) : failure(out));
out = await run(depth, { strings: { root: "[1,null,2,null,3,null,4]" } });
check("tree input with nulls", lastMessage(out.result) === "Result: 4", failure(out));
const calls = out.result.steps?.at(-1).variables.__callTree__?.map((n) => n.label) ?? [];
check("recursion names the node it is on", calls.includes("maxDepth(1)") && calls.includes("maxDepth(null)"), JSON.stringify(calls));
out = await run(depth, { strings: { root: "" } });
check("empty tree", lastMessage(out.result) === "Result: 0", failure(out));
out = await run(depth, { strings: { root: "1, two" } });
check("bad tree input is explained", !out.result.ok && /level order/.test(out.result.errors[0].message), failure(out));

out = await run(`${LIST}// @viz sorted
ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
  if (!a) return b;
  if (!b) return a;
  if (a->val <= b->val) { a->next = mergeTwoLists(a->next, b); return a; }
  b->next = mergeTwoLists(a, b->next);
  return b;
}
`, { values: { b: [4, 6] } });
check("two lists", lastMessage(out.result) === "Result: [1, 2, 3, 4, 5, 6, 8, 9]", failure(out));

// LeetCode pastes the definition as a comment
out = await run(`/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 * };
 */
class Solution {
public:
  ListNode* addOne(ListNode* head) {
    ListNode* first = new ListNode(1, head);
    return first;
  }
};
`, { values: { head: [2, 3] } });
check("ListNode is supplied", lastMessage(out.result) === "Result: [1, 2, 3]", failure(out));
check("supplied types keep line numbers and are not stepped into",
  out.result.ok && out.result.steps.every((s) => s.lineRef.line >= 10 && s.lineRef.line <= 14) &&
    out.result.steps.filter((s) => s.lineRef.line === 12).length === 1,
  JSON.stringify(out.result.steps?.map((s) => s.lineRef.line)));

out = await run(`bool isSameTree(TreeNode* p, TreeNode* q) {
  if (!p || !q) return p == q;
  return p->val == q->val && isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
}
`);
check("TreeNode is supplied", lastMessage(out.result) === "Result: true", failure(out));

out = await run(`int main() {
  TreeNode* root = new TreeNode(2, new TreeNode(1), new TreeNode(3));
  ListNode* head = new ListNode(9);
}
`);
check("own main gets both types", out.result.ok && graphOf(out.result.steps.at(-1)).nodes.length === 4, failure(out));

out = await run(`typedef struct Item { long val; struct Item* next; } ListNode;
long first(ListNode* head) {
  return head->val;
}
`);
check("own ListNode is kept", lastMessage(out.result) === "Result: 5", failure(out));

// ── Graphs ───────────────────────────────────────────────────────────────────
const graphAt = (out, name) => out.result.steps?.at(-1).variables.__graphs__?.find((g) => g.name === name);
const edgesOf = (g) => g?.edges.map((e) => `${e.from}${e.both ? "-" : ">"}${e.to}${e.weight ? ":" + e.weight : ""}`).sort().join(" ");

const bfs = `void bfs(vector<vector<int>>& graph, int start) {
  vector<bool> visited(graph.size());
  queue<int> q;
  q.push(start);
  visited[start] = true;
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    for (int v : graph[u]) {
      if (!visited[v]) {
        visited[v] = true;
        q.push(v);
      }
    }
  }
}
`;
out = await run(bfs);
check("graph parameter gets a default graph", edgesOf(graphAt(out, "graph")) === "0-1 0-2 1-3 2-3 3-4", failure(out) + " " + edgesOf(graphAt(out, "graph")));
check("visited nodes are marked", graphAt(out, "graph")?.nodes.every((n) => n.visited), JSON.stringify(graphAt(out, "graph")?.nodes));
check("bool array shows as 1 and 0", out.result.steps.at(-1).variables.__namedArrays__.find((a) => a.name === "visited")?.values.join("") === "11111");
check("graph is not also drawn as a grid", !out.result.steps.at(-1).variables.__matrices__);
check("node in hand and its edge are lit",
  out.result.steps.some((s) => s.variables.__graphs__?.[0].edges.some((e) => e.active) && s.variables.__graphs__[0].nodes.some((n) => n.names.includes("u"))));
out = await run(bfs, { matrices: { graph: [[1], [0], []] } });
check("edited graph keeps an isolated node", graphAt(out, "graph")?.nodes.map((n) => `${n.id}${n.visited ? "*" : ""}`).join(" ") === "0* 1* 2", failure(out));

out = await run(`int main() {
  vector<pair<int, int>> adj[3];
  adj[0].push_back({1, 4});
  adj[1].push_back({2, 7});
  vector<int> dist(3, INT_MAX);
  dist[0] = 0;
  map<string, vector<string>> routeGraph = {{"a", {"b"}}, {"b", {"a"}}};
  int adjMatrix[3][3] = {{0, 5, 0}, {5, 0, 0}, {0, 2, 0}};
  // @viz graph roads
  vector<set<int>> roads = {{1}, {0}};
  vector<vector<int>> grid = {{1, 2}, {3, 4}};
}
`);
check("weighted list with distances", edgesOf(graphAt(out, "adj")) === "0>1:4 1>2:7" && graphAt(out, "adj").nodes.map((n) => n.note).join() === "0,∞,∞", edgesOf(graphAt(out, "adj")) + " " + JSON.stringify(graphAt(out, "adj")?.nodes));
check("map with string nodes", edgesOf(graphAt(out, "routeGraph")) === "a-b", edgesOf(graphAt(out, "routeGraph")));
check("weighted matrix", edgesOf(graphAt(out, "adjMatrix")) === "0-1:5 2>1:2", edgesOf(graphAt(out, "adjMatrix")));
check("annotated name", edgesOf(graphAt(out, "roads")) === "0-1", edgesOf(graphAt(out, "roads")));
check("a grid stays a grid", out.result.steps.at(-1).variables.__matrices__.map((m) => m.name).join() === "grid");

out = await run(`struct Trie { Trie* child[26] = {}; bool end = false; };
int main() {
  Trie* root = new Trie();
  root->child[1] = new Trie();
  vector<vector<int>> flights = {{0, 1, 100}, {1, 2, 50}, {2, 0, 7}};
  string s = "abba";
  int left = 0, right = 3;
  while (left < right) {
    if (s[left] != s[right]) break;
    left++;
    right--;
  }
}
`);
const trieEnd = out.result.steps?.at(-1);
check("trie edges carry letters", trieEnd?.variables.__nodes__.nodes.some((n) => n.links[0]?.[0] === "child[b]"));
check("edge list is a graph", edgesOf(graphAt(out, "flights")) === "0>1:100 1>2:50 2>0:7", edgesOf(graphAt(out, "flights")));
check("pointers on a string", out.result.steps?.some((s) => s.viz?.cursors?.target === "s" && s.viz.cursors.names.join() === "left,right"));

// ── Fallback, for when there is no tracer ────────────────────────────────────
const { CppCompilerService } = await server.ssrLoadModule("/src/services/CppCompilerService.ts");
const { useFileStore } = await server.ssrLoadModule("/src/store/useFileStore.ts");
const entries = INPUT.map((value, i) => ({ id: `n${i}`, value }));
for (const file of useFileStore.getState().files.filter((f) => f.isBuiltIn)) {
  // untouched plays the hand-written animation, edited goes to the interpreter
  for (const [how, source] of [["untouched", file.content], ["edited", `${file.content}\n`]]) {
    const result = new CppCompilerService().compile(source, entries);
    const last = result.steps?.at(-1);
    const sorted = !file.name.endsWith("_sort.cpp") || (last && JSON.stringify(values(last)) === "[1,2,3,5,8,9]");
    check(`fallback ${file.name} ${how}`, result.ok && !!last && sorted, result.ok ? "" : result.errors.at(-1)?.message);
  }
}

// ── Failures ─────────────────────────────────────────────────────────────────
out = await run("void f(int arr[], int n) {\n  int x = 1\n  x++;\n}\n");
// gcc reports a missing ";" where it notices it: the following line
check("compile error has real line", !out.result.ok && out.result.errors[0].line === 3 && /expected/.test(out.result.errors[0].message), JSON.stringify(out.result.errors[0]));

out = await run("void f(vector<int>& a) {\n  int i = 50;\n  a[i] = 1;\n}\n");
check("out of bounds stops at line", out.result.ok && out.result.errors.some((e) => e.line === 3 && /SIGABRT/.test(e.message)), out.result.errors[0]?.message);

out = await run("int main() {\n  int x = 0;\n  for (;;) ;\n}\n");
check("endless one-liner is killed", out.result.ok && /time limit/.test(out.result.errors[0]?.message ?? ""), `${out.ms}ms ${out.result.errors[0]?.message}`);

out = await run("int main() {\n  int x = 0;\n  while (true) {\n    x++;\n    x--;\n  }\n}\n");
check("long loop hits step limit", out.result.ok && /step limit/.test(out.result.errors[0]?.message ?? ""), `${out.ms}ms steps=${out.result.steps?.length}`);

out = await run("void f(list<int>& a) {\n  a.clear();\n}\n");
check("unsupported parameter is explained", !out.result.ok && /not supported yet/.test(out.result.errors[0].message), out.result.errors[0]?.message);

// the second run of the same source reuses its signatures
const twice = "int total(vector<int>& a) {\n  int s = 0;\n  for (int x : a) s += x;\n  cout << s << endl;\n  return s;\n}\n";
const first = await run(twice);
out = await run(twice, { array: [10, 20] });
check("same source, new input", first.result.outputLines?.join() === "28" && out.result.outputLines?.join() === "30", `${first.ms}ms then ${out.ms}ms`);

// ── Containment ──────────────────────────────────────────────────────────────
out = await run(`int main() {
  ifstream a("/etc/passwd");
  ifstream b("${process.env.HOME}/.bashrc");
  cout << a.good() << b.good() << endl;
}
`);
check("cannot read host files", out.result.outputLines.join() === "00", out.result.outputLines.join());

// bounded at 400, so a missing limit fails the check without harming the machine
out = await run(`#include <unistd.h>
int main() {
  int kids = 0;
  for (int i = 0; i < 400; i++) { pid_t p = fork(); if (p == 0) { sleep(3); _exit(0); } if (p > 0) kids++; }
  cout << kids << endl;
}
`);
const kids = Number(out.result.outputLines?.join());
check("process count is capped", kids > 0 && kids < 256, `children=${kids}`);

out = await run(`#include <unistd.h>
int main() {
  remove("stdout.txt");
  int made = symlink("/etc/os-release", "stdout.txt");
}
`);
check("symlinked output is not followed", out.result.ok && out.result.outputLines.length === 0, JSON.stringify(out.result.outputLines).slice(0, 80));

for (const [name, body] of [
  ["newline", String.raw`cout << 7 << "\n";`],
  ["no newline", "cout << 7;"],
  ["printf", String.raw`printf("7\n");`],
]) {
  out = await run(`int main() {\n  ${body}\n}\n`);
  check(`unflushed output: ${name}`, out.result.outputLines?.join() === "7", JSON.stringify(out.result.outputLines));
}

// a byte that is no letter is a number; the name of a template function is without its types
out = await run(`#include <bits/stdc++.h>
using namespace std;
template <class It> int down(It b, It e) {
  if (e - b < 2) return 0;
  return 1 + down(b + 1, e);
}
int main() {
  vector<char> used(3, 0), word = {'a', 'b', '\\n'};
  used[1] = 1;
  signed char low = -1;
  vector<int> v = {1, 2, 3};
  cout << down(v.begin(), v.end());
}
`);
const bytes = out.trace.records.at(-1)?.stack[0].vars ?? {};
check("0/1 flags kept as char", JSON.stringify([bytes.used, bytes.word, bytes.low]) === String.raw`[[0,1,0],["a","b","\n"],-1]`, JSON.stringify(bytes));
const named = [...new Set(out.result.steps?.flatMap((s) => (s.callStack ?? []).map((f) => f.functionName)) ?? [])];
check("template function has its plain name", named.sort().join() === "down,main", named.join());

const request = (headers, remoteAddress = "127.0.0.1") => ({
  headers: { host: "localhost:5174", origin: "http://localhost:5174", "content-type": "application/json", ...headers },
  socket: { remoteAddress },
});
check("accepts own page", allowed(request({})));
check("rejects foreign origin", !allowed(request({ origin: "https://evil.example" })));
check("rejects rebound host", !allowed(request({ host: "evil.example", origin: "http://evil.example" })));
check("rejects form post", !allowed(request({ "content-type": "text/plain" })));
check("rejects remote client", !allowed(request({}, "192.168.1.20")));

// ── Arrays sized at run time ────────────────────────────────────────────────
for (const open of [" {", "\n{"]) {
  out = await run(`int main()${open}
  int n = 4;
  int a[n];
  for (int i = 0; i < n; i++) {
    a[i] = i * i;
  }
  cout << a[3];
}
`);
  check("array sized at run time is traced", out.result.steps?.length > 8 && JSON.stringify(out.result.steps).includes("9"), failure(out));
}

// ── Members of a class ───────────────────────────────────────────────────────
out = await run(`class Bag {
  vector<int> kept;
public:
  void put(int x) {
    kept.push_back(x);
    kept.push_back(x + 1);
  }
};
int main() {
  Bag bag;
  bag.put(4);
}
`);
check("class members are shown", out.result.steps?.some((s) => JSON.stringify(s).includes("kept") && JSON.stringify(s).includes("[4,5]") || JSON.stringify(s.payload ?? s).includes("4, 5")), failure(out));

out = await run("int twice(int x) {\n  int y = 2 * x;\n  return y;\n}\nint main() {\n  for (int i = 1; i < 5; i++) cout << twice(i);\n}\n");
check("each call from a loop on one line is traced", out.trace.records.filter((r) => r.line === 3).map((r) => r.stack.at(-1).vars.y).join() === "2,4,6,8", failure(out));

out = await run(`struct Node { int val; Node* next; };
int len(Node* p, Node* q) {
  int n = 0;
  while (p) { n++; p = p->next; }
  return n;
}
int main() {
  Node z{9, nullptr}, a{1, &z}, b{5, &z};
  cout << len(&a, &b);
}
`);
end2 = out.result.steps?.at(-1);
check("nodes held in variables are drawn, also those nothing points to", end2 && linksOf(graphOf(end2)).split(" ").sort().join(" ") === "1:next=9 5:next=9 9:"
  && Object.values(graphOf(end2).pointers).flat().sort().join() === "a,b,z", JSON.stringify(end2?.variables.__nodes__));

out = await run(`struct Node { unordered_map<char, Node*> next; bool end = false; };
int main() {
  Node* root = new Node;
  for (string w : {"to", "ta"}) {
    Node* n = root;
    for (char c : w) {
      if (!n->next[c]) n->next[c] = new Node;
      n = n->next[c];
    }
    n->end = true;
  }
}
`);
end2 = out.result.steps?.at(-1);
check("a trie with map links is drawn as a tree", end2 && graphOf(end2).nodes.length === 4 && graphOf(end2).nodes.every((n) => n.tree)
  && graphOf(end2).nodes.flatMap((n) => n.links.map(([name]) => name)).sort().join() === "next[a],next[o],next[t]"
  && graphOf(end2).nodes.some((n) => n.links.map(([name]) => name).join() === "next[a],next[o]"), JSON.stringify(end2?.variables.__nodes__));

// ── Names and lambdas ────────────────────────────────────────────────────────
out = await run(`#include <bits/stdc++.h>
using namespace std;
vector<string> path;
int main() {
  array<int, 3> fixed = {4, 5, 6};
  function<void(int)> walk = [&](int left) {
    if (!left) return;
    path.push_back("x");
    walk(left - 1);
  };
  walk(2);
  vector<int> v = {3, 1, 2};
  sort(v.begin(), v.end(), [](int a, int b) { return a < b; });
  cout << path.size();
}
`);
{
  const text = JSON.stringify(out.trace.records);
  check("a global of strings keeps its name", text.includes('"path":["x","x"]') && !text.includes("abi:cxx11"), failure(out));
  check("std::array is a list", text.includes('"fixed":[4,5,6]'));
  check("a lambda kept in std::function is stepped into", out.trace.records.filter((r) => r.line === 8).length === 2);
  check("a lambda goes by its variable's name", text.includes('"fn":"walk"') && !text.includes("operator()"));
  check("a lambda given to sort is not", !text.includes('"a":'));
  check("std::function is not a variable", !text.includes('"walk":'));
}

// ── Objects ──────────────────────────────────────────────────────────────────
out = await run(`#include <bits/stdc++.h>
using namespace std;
struct Box { int size; vector<int> items; };
int main() {
  Box b{2, {7, 8}};
  auto twice = [&](int x) { return x * b.size; };
  cout << twice(4);
}
`);
{
  const { variables } = out.result.steps.at(-1);
  check("an object is one text with a part per field", JSON.stringify(variables.__texts__?.b) === '["size: 2","items: [7, 8]"]', JSON.stringify(variables));
  check("a lambda is not a variable", !("twice" in variables), JSON.stringify(variables));
}

out = await run(`#include <bits/stdc++.h>
using namespace std;
mt19937 rng(7);
struct Dice { mt19937_64 gen; int sides; };
class Bag {
  default_random_engine own;
  int kept = 3;
public:
  int draw(mt19937& from) {
    uniform_int_distribution<int> pick(0, kept);
    int got = pick(from);
    return got * 0 + kept;
  }
};
int main() {
  mt19937 gen(42);
  Dice d{mt19937_64(1), 6};
  Bag bag;
  int left = bag.draw(gen) + rng() * 0;
  cout << left + d.sides;
}
`);
{
  const text = JSON.stringify(out.trace.records);
  check("a random generator is not a value", !/_M_|"(rng|gen|own|from|pick)":/.test(text) && text.includes('"d":{"sides":6}') && text.includes('"kept":3') && out.trace.output.join("") === "9", text.slice(0, 300));
}

const kruskal = readFileSync(new URL("corpus/kruskal.cpp", import.meta.url), "utf8");
check("Kruskal is named before its union find", (await run(kruskal)).result.findings?.map((f) => f.id).join() === "kruskal,union-find");

// at the closing brace locals are destroyed one by one, the last one first
out = await run(`#include <bits/stdc++.h>
using namespace std;
struct Box { int size; vector<int> items; };
struct Kept { vector<int> items; ~Kept() = default; };
struct Loud {
  int id;
  ~Loud() {
    cout << id;
  }
};
struct Holder { Loud inner; };
int main() {
  Holder h{{7}};
  Box b{2, {7, 8}};
  Kept k{{5, 6}};
  Box last{3, {9, 9, 9}};
  int done = 1;
}
`);
{
  const { stack } = out.trace.records.at(-1); // in ~Loud, when the others are gone
  const inside = out.trace.records.filter((r) => r.stack.length > 1).map((r) => r.stack.at(-1).fn);
  check("destroyed locals keep their last value",
    stack.length > 1 && JSON.stringify(stack[0].vars) === '{"h":{"inner":{"id":7}},"b":{"size":2,"items":[7,8]},"k":{"items":[5,6]},"last":{"size":3,"items":[9,9,9]},"done":1}', JSON.stringify(stack[0].vars));
  check("destructors made by the compiler are no steps", !inside.some((fn) => /~(Box|Kept|Holder)/.test(fn)), inside.join(" "));
  check("a destructor in the code still is, also as a member", out.trace.records.some((r) => r.line === 8) && out.trace.output.join("") === "7", inside.join(" "));
}

// a local array is drawn from its own line on, with the values it has there
out = await run(`#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 3;
  vector<int> nums{4, 8, 15};
  nums[0] = 1;
  nums.push_back(n);
}
`);
{
  const shown = out.result.steps.map((s) => `${s.lineRef.line}:${values(s)}`).join(" ");
  check("a local array is not drawn before its line", shown.startsWith("3: 4: 5:4,8,15 6:1,8,15 7:1,8,15,3"), shown);
  check("declaring an array is no insert", out.result.steps.at(-1).runningStats.inserts === 1, JSON.stringify(out.result.steps.at(-1).runningStats));
}

// a pointer to an object shows the object, never memory that is gone
out = await run(`#include <bits/stdc++.h>
using namespace std;
struct Point { int x, y; };
struct Line { Point* from; Point* to; };
struct Loud {
  int id;
  ~Loud() {
    cout << id;
  }
};
struct Box { vector<int> items; };
int main() {
  Loud loud{7};
  Point at{3, 4};
  Point* p = &at;
  p->x = 10;
  Line line{p, nullptr};
  Point* made = new Point{1, 2};
  vector<Point*> all{p, made};
  delete made;
  int gone = 1;
  made = new Point{5, 6};
  Box box{{7, 8}};
  Box* b = &box;
  Box& r = box;
  p = nullptr;
}
`);
{
  // after line n ran
  const at = (n) => out.result.steps.filter((s) => s.lineRef.line === n).at(-1)?.variables ?? {};
  const last = out.result.steps.at(-1).variables;
  const seen = [at(15).p, at(16).p, at(17).line, at(19).all, at(20).made, at(21).all, at(22).made, last.p, last.b, last.r];
  check("a pointer to an object shows the object", JSON.stringify(seen.slice(0, 4)) ===
    JSON.stringify(["&{x: 3, y: 4}", "&{x: 10, y: 4}", "{from: &{x: 10, y: 4}, to: null}", ["&{x: 10, y: 4}", "&{x: 1, y: 2}"]]) && JSON.stringify(at(16).__texts__?.p) === '["x: 10","y: 4"]', JSON.stringify(seen));
  check("a deleted object is not read", at(21).made === "deleted" && seen[4] === "deleted" && seen[5][1] === "deleted" && seen[6] === "&{x: 5, y: 6}");
  check("a pointer to a destroyed object keeps its last value", out.trace.records.at(-1).stack.length > 1
    && JSON.stringify(seen.slice(7)) === '["null","&{items: [7, 8]}","{items: [7, 8]}"]');
}

out = await run(`struct Node { int val; unique_ptr<Node> left, right; weak_ptr<int> note; };
int main() {
  auto root = make_unique<Node>();
  root->val = 1;
  root->left = make_unique<Node>();
  root->left->val = 2;
  auto shared = make_shared<int>(7);
  weak_ptr<int> gone = shared;
  shared.reset();
  cout << root->left->val;
}`);
end2 = out.result.steps?.at(-1);
check("smart pointers link nodes", graphOf(end2)?.nodes.length === 2 && graphOf(end2).nodes.some((n) => n.links.length === 1 && n.links[0][0] === "left")
  && JSON.stringify(out.trace.records.at(-1).stack[0].vars.gone) === '{"$ptr":"0x0","$to":null}', JSON.stringify([end2?.variables.__nodes__, out.trace.records.at(-1)?.stack[0].vars]));

out = await run(`struct Node { int val; unique_ptr<Node> next; };
int first(Node* head) { return head->val; }`);
check("no input is built for nodes with smart pointers", !out.result.ok, JSON.stringify(out.result.errors));

out = await run(`int main() {
  string s = "ab"; list<int> l = {7, 8}; deque<int> d = {5};
  map<char, int> m = {{'d', 4}}; set<int> none; unordered_map<int, long> u = {{1, 2}};
  auto a = s.begin(); auto b = l.begin(); auto c = d.begin(); auto e = m.begin(); auto f = u.begin();
  auto g = m.end(); auto h = none.end(); auto i = u.end();
  cout << *a;
}`);
const stood = out.trace.records.at(-1)?.stack[0].vars ?? {};
check("iterators show their element", JSON.stringify([..."abcefghi"].map((n) => stood[n]?.$to))
  === '["a",7,5,{"first":"d","second":4},{"first":1,"second":2},"end","end","end"]', JSON.stringify(stood));

out = await run(`vector<int> up(3, -1);
int top(int x) { return up[x] < 0 ? x : up[x] = top(up[x]); }
int main() {
  for (auto [p, q] : vector<pair<int, int>>{{0, 1}, {1, 2}, {0, 2}}) {
    int x = top(p), y = top(q);
    if (x == y) continue;
    up[x] += up[y];
    up[y] = x;
  }
  cout << up[0];
}`);
check("a root holding its size is no edge", JSON.stringify(out.result.steps?.at(-1)?.variables.__graphs__?.[0]?.nodes.map((n) => n.id)) === '["0","1","2"]',
  JSON.stringify(out.result.steps?.at(-1)?.variables.__graphs__));

// ── The model's guess, with the model faked ──────────────────────────────────
const { explain } = await server.ssrLoadModule("/tracer/explain.ts");
const realFetch = globalThis.fetch;
const answering = (content) => { globalThis.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content } }] }) }); };
answering('{"steps":"running best","name":"Kadane","line":1,"second":"none"}');
check("guess is read", (await explain("int main() {}"))?.name === "Kadane");
const made = (name, line, second) => JSON.stringify({ steps: "x", name, line, second });
answering(made("Greedy choice", 9, "Binary search"));
check("made up line and impossible second name are dropped", JSON.stringify(await explain("int main() {}")) === '{"name":"Greedy choice","reason":"x"}');
answering(made("Heap", 1, "none"));
check("a heap needs a heap", (await explain("int main() {}")) === null && (await explain("priority_queue<int> q;"))?.name === "Heap");
answering(made("Frequency counting", 1, "none"));
check("a guess does not repeat a rule", (await explain("int main() {}", ["Frequency counting"])) === null);
for (const bad of [made("unknown", 1, "none"), made("None of these", 1, "none"), "not json", '{"name":5,"steps":"x"}']) {
  answering(bad);
  check(`no guess from ${bad.slice(0, 20)}`, !(await explain("int main() {}")));
}
globalThis.fetch = async () => { throw new Error("refused"); };
check("no guess without a model", (await explain("int main() {}")) === undefined);
globalThis.fetch = async (url) => {
  if (url.includes(":1234/")) throw new Error("refused");
  return { ok: true, json: async () => ({ choices: [{ message: { content: '{"steps":"queue","name":"BFS"}' } }] }) };
};
check("guess falls back to llama-server", (await explain("int main() {}"))?.name === "BFS");
globalThis.fetch = realFetch;

await server.close();
console.log(failures ? `${failures} FAILED` : "all passed");
process.exit(failures ? 1 : 0);

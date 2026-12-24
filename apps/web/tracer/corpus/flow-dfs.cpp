// expect: max-flow
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct E { int to, cap; };
vector<E> es;
vector<vector<int>> g(5);
vector<char> used;
void link(int a, int b, int c) {
  g[a].push_back(es.size());
  es.push_back({b, c});
  g[b].push_back(es.size());
  es.push_back({a, 0});
}
int push(int u, int t, int f) {
  if (u == t) return f;
  used[u] = 1;
  for (int id : g[u]) {
    if (used[es[id].to] || es[id].cap == 0) continue;
    int got = push(es[id].to, t, min(f, es[id].cap));
    if (got) {
      es[id].cap -= got;
      es[id ^ 1].cap += got;
      return got;
    }
  }
  return 0;
}
int main() {
  link(0, 1, 5);
  link(0, 2, 4);
  link(1, 3, 3);
  link(2, 3, 4);
  link(1, 2, 2);
  link(3, 4, 8);
  int flow = 0;
  while (true) {
    used.assign(5, 0);
    int f = push(0, 4, 1e9);
    if (!f) break;
    flow += f;
  }
  cout << flow;
}

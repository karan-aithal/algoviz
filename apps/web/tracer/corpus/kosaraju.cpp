// expect: strong-components
// allow: dfs,topological-sort
#include <bits/stdc++.h>
using namespace std;
int n = 5;
vector<vector<int>> g = {{1}, {2}, {0, 3}, {4}, {}}, back(5);
vector<int> order, comp(5, -1);
vector<bool> seen(5);
void first(int u) {
  seen[u] = true;
  for (int v : g[u]) if (!seen[v]) first(v);
  order.push_back(u);
}
void second(int u, int c) {
  comp[u] = c;
  for (int v : back[u]) if (comp[v] < 0) second(v, c);
}
int main() {
  for (int u = 0; u < n; u++) for (int v : g[u]) back[v].push_back(u);
  for (int u = 0; u < n; u++) if (!seen[u]) first(u);
  int c = 0;
  for (int i = n - 1; i >= 0; i--) if (comp[order[i]] < 0) second(order[i], c++);
  cout << c;
}

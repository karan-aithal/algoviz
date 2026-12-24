// expect: low-link
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> g = {{1, 2}, {0, 2}, {0, 1, 3}, {2, 4}, {3}};
vector<int> in(5, -1), low(5, 0);
int t = 0;
void dfs(int u, int from) {
  in[u] = low[u] = t++;
  for (int v : g[u]) {
    if (v == from) continue;
    if (in[v] >= 0) {
      low[u] = min(low[u], in[v]);
    } else {
      dfs(v, u);
      low[u] = min(low[u], low[v]);
      if (low[v] > in[u]) cout << u << "-" << v << " ";
    }
  }
}
int main() {
  dfs(0, -1);
}

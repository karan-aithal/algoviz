// expect: dfs
#include <bits/stdc++.h>
using namespace std;
bool dfs(int u, vector<vector<int>>& g, vector<int>& color) {
  color[u] = 1;
  for (int v : g[u]) {
    if (color[v] == 1) return true;
    if (color[v] == 0 && dfs(v, g, color)) return true;
  }
  color[u] = 2;
  return false;
}
int main() {
  vector<vector<int>> g = {{1, 2}, {3}, {3, 4}, {5}, {5}, {}};
  vector<int> color(6, 0);
  bool cyc = false;
  for (int i = 0; i < 6; i++) {
    if (color[i] == 0 && dfs(i, g, color)) cyc = true;
  }
  cout << (cyc ? "cycle" : "none");
}

// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 5;
  vector<vector<array<int, 2>>> g(n);
  int e[][3] = {{0, 1, 1}, {0, 2, 2}, {1, 2, 1}, {1, 3, 4}, {2, 3, 3}, {3, 4, 2}};
  for (auto& x : e) { g[x[0]].push_back({x[1], x[2]}); g[x[1]].push_back({x[0], x[2]}); }
  vector<int> dist(n, 1e9), ways(n, 0);
  set<pair<int, int>> open;
  dist[0] = 0; ways[0] = 1;
  open.insert({0, 0});
  while (!open.empty()) {
    int u = open.begin()->second;
    open.erase(open.begin());
    for (auto [v, w] : g[u]) {
      if (dist[u] + w < dist[v]) {
        open.erase({dist[v], v});
        dist[v] = dist[u] + w;
        ways[v] = ways[u];
        open.insert({dist[v], v});
      } else if (dist[u] + w == dist[v]) ways[v] += ways[u];
    }
  }
  cout << dist[4] << " " << ways[4];
}

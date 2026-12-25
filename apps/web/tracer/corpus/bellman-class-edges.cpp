// expect: bellman-ford
#include <bits/stdc++.h>
using namespace std;
class Graph {
  int n;
  vector<tuple<int, int, int>> edges;
public:
  Graph(int n) : n(n) {}
  void add(int u, int v, int w) { edges.emplace_back(u, v, w); }
  vector<int> shortest(int src) {
    vector<int> d(n, 1e9);
    d[src] = 0;
    for (int round = 1; round < n; round++) {
      bool changed = false;
      for (auto& [u, v, w] : edges)
        if (d[u] != 1e9 && d[u] + w < d[v]) { d[v] = d[u] + w; changed = true; }
      if (!changed) break;
    }
    return d;
  }
};
int main() {
  Graph g(5);
  g.add(3, 4, 2); g.add(2, 3, 1); g.add(1, 2, -3); g.add(0, 1, 6); g.add(0, 2, 5);
  for (int x : g.shortest(0)) cout << x << " ";
}

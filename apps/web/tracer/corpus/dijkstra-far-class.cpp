// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
class Graph {
  int n;
  vector<vector<pair<int,int>>> adj;
public:
  Graph(int n) : n(n), adj(n) {}
  void link(int a, int b, int w) {
    adj[a].push_back({b, w});
    adj[b].push_back({a, w});
  }
  vector<int> from(int s) {
    vector<int> d(n, INT_MAX);
    set<pair<int,int>> open;
    d[s] = 0;
    open.insert({0, s});
    while (!open.empty()) {
      int u = open.begin()->second;
      open.erase(open.begin());
      for (auto& [v, w] : adj[u]) {
        if (d[v] > d[u] + w) {
          open.erase({d[v], v});
          d[v] = d[u] + w;
          open.insert({d[v], v});
        }
      }
    }
    return d;
  }
};
int main() {
  Graph g(5);
  g.link(0, 1, 4);
  g.link(0, 2, 1);
  g.link(2, 1, 2);
  g.link(1, 3, 5);
  g.link(3, 4, 3);
  for (int x : g.from(0)) cout << x << " ";
}

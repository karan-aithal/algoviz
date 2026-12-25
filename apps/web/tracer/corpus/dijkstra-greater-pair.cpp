// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
typedef pair<int, int> pii;
int main() {
  int V = 5;
  vector<pii> adj[5];
  auto addEdge = [&](int u, int v, int w) { adj[u].push_back({v, w}); adj[v].push_back({u, w}); };
  addEdge(0, 1, 4); addEdge(0, 2, 1); addEdge(2, 1, 2); addEdge(1, 3, 5); addEdge(2, 3, 8); addEdge(3, 4, 3);
  vector<int> dist(V, INT_MAX);
  priority_queue<pii, vector<pii>, greater<pii>> pq;
  dist[0] = 0;
  pq.push({0, 0});
  while (!pq.empty()) {
    int u = pq.top().second;
    pq.pop();
    for (auto x : adj[u]) {
      int v = x.first, weight = x.second;
      if (dist[v] > dist[u] + weight) {
        dist[v] = dist[u] + weight;
        pq.push({dist[v], v});
      }
    }
  }
  for (int d : dist) cout << d << " ";
}

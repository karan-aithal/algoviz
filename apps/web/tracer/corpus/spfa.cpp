// expect: bellman-ford
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<pair<int,int>>> g(5);
  g[0] = {{1, 6}, {2, 7}};
  g[1] = {{3, 5}};
  g[2] = {{3, -3}, {1, 8}};
  g[3] = {{4, 2}, {1, -2}};
  vector<int> dist(5, 1000000);
  vector<bool> in(5, false);
  queue<int> q;
  dist[0] = 0;
  q.push(0);
  in[0] = true;
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    in[u] = false;
    for (auto [v, w] : g[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        if (!in[v]) {
          q.push(v);
          in[v] = true;
        }
      }
    }
  }
  for (int x : dist) cout << x << " ";
}

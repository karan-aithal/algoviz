// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{3,1}},{{1,2},{3,5}},{{4,3}},{}};
  vector<int> dist(5, INT_MAX);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  dist[0] = 0;
  pq.push({0, 0});
  while (!pq.empty()) {
    auto [d, u] = pq.top();
    pq.pop();
    if (d > dist[u]) continue;
    for (auto [v, w] : g[u]) {
      int next = d + w;
      if (next < dist[v]) {
        dist[v] = next;
        pq.push({next, v});
      }
    }
  }
  for (int d : dist) cout << d << " ";
}

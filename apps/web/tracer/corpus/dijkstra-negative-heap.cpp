// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 5;
  vector<vector<pair<int, int>>> road(n);
  auto way = [&](int a, int b, int w) { road[a].emplace_back(b, w); road[b].emplace_back(a, w); };
  way(0, 1, 4); way(0, 2, 1); way(2, 1, 2); way(1, 3, 5); way(2, 3, 8); way(3, 4, 3);
  vector<int> far(n, INT_MAX);
  priority_queue<pair<int, int>> next;
  far[0] = 0;
  next.push({0, 0});
  while (next.size()) {
    int d = -next.top().first, u = next.top().second;
    next.pop();
    if (d != far[u]) continue;
    for (auto& [v, w] : road[u])
      if (d + w < far[v]) { far[v] = d + w; next.push({-far[v], v}); }
  }
  for (int d : far) cout << d << " ";
}

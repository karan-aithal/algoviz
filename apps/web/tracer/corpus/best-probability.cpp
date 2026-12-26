// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<pair<int, double>>> g(4);
  auto e = [&](int a, int b, double p) { g[a].push_back({b, p}); g[b].push_back({a, p}); };
  e(0, 1, 0.5); e(1, 2, 0.5); e(0, 2, 0.2); e(2, 3, 0.9); e(1, 3, 0.3);
  vector<double> chance(4, 0.0);
  chance[0] = 1;
  priority_queue<pair<double, int>> q;
  q.push({1.0, 0});
  while (!q.empty()) {
    auto [p, u] = q.top();
    q.pop();
    if (p < chance[u]) continue;
    for (auto [v, w] : g[u])
      if (p * w > chance[v]) { chance[v] = p * w; q.push({chance[v], v}); }
  }
  cout << chance[3];
}

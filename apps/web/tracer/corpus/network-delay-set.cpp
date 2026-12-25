// expect: dijkstra
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, vector<pair<int, int>>> g;
  int edges[][3] = {{2, 1, 1}, {2, 3, 1}, {3, 4, 1}, {1, 4, 5}};
  for (auto& [u, v, w] : edges) g[u].emplace_back(v, w);
  map<int, int> done;
  set<pair<int, int>> open = {{0, 2}};
  while (!open.empty()) {
    auto [t, u] = *open.begin();
    open.erase(open.begin());
    if (done.count(u)) continue;
    done[u] = t;
    for (auto [v, w] : g[u]) if (!done.count(v)) open.insert({t + w, v});
  }
  int worst = 0;
  for (auto [u, t] : done) worst = max(worst, t);
  cout << worst;
}

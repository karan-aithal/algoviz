// expect: dijkstra
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> times = {{2, 1, 1}, {2, 3, 1}, {3, 4, 1}, {1, 4, 5}, {4, 5, 2}};
  unordered_map<int, vector<pair<int,int>>> g;
  for (auto& t : times) g[t[0]].push_back({t[1], t[2]});
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  unordered_map<int, int> done;
  pq.push({0, 2});
  while (!pq.empty()) {
    auto [d, u] = pq.top();
    pq.pop();
    if (done.count(u)) continue;
    done[u] = d;
    for (auto [v, w] : g[u]) {
      if (!done.count(v)) pq.push({d + w, v});
    }
  }
  int last = 0;
  for (auto [u, d] : done) last = max(last, d);
  cout << last;
}

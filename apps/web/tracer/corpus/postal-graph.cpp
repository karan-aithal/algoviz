// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
using Edge = tuple<int, int, int>;
int main() {
  vector<Edge> edges = {{0, 1, 7}, {0, 2, 3}, {2, 1, 1}, {1, 3, 2}, {2, 3, 8}, {3, 4, 5}};
  const int N = 5;
  vector<vector<pair<int, int>>> out(N);
  for (auto [a, b, w] : edges) { out[a].push_back({b, w}); out[b].push_back({a, w}); }
  vector<optional<int>> done(N);
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> q;
  q.emplace(0, 0);
  while (!q.empty()) {
    auto [d, at] = q.top(); q.pop();
    if (done[at]) continue;
    done[at] = d;
    for (auto [to, w] : out[at]) if (!done[to]) q.emplace(d + w, to);
  }
  for (auto& d : done) cout << *d << ' ';
}

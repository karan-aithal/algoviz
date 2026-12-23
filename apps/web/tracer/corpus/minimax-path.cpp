// expect:
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
  vector<bool> done(5, false);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  pq.push({0, 0});
  while (!pq.empty()) {
    auto [worst, u] = pq.top();
    pq.pop();
    if (done[u]) continue;
    done[u] = true;
    if (u == 4) { cout << worst; break; }
    for (auto [v, w] : g[u])
      if (!done[v]) pq.push({max(worst, w), v});
  }
}

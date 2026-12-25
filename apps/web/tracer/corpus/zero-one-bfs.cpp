// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<pair<int,int>>> g(5);
  auto edge = [&](int a, int b, int w) { g[a].push_back({b, w}); g[b].push_back({a, w}); };
  edge(0, 1, 0); edge(0, 2, 1); edge(1, 3, 1); edge(2, 3, 0); edge(3, 4, 1);
  vector<int> d(5, 1e9);
  deque<int> q{0};
  d[0] = 0;
  while (!q.empty()) {
    int u = q.front();
    q.pop_front();
    for (auto [v, w] : g[u]) {
      if (d[u] + w < d[v]) {
        d[v] = d[u] + w;
        if (w) q.push_back(v);
        else q.push_front(v);
      }
    }
  }
  cout << d[4];
}

// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<array<int, 2>>> road = {{{1, 7}, {2, 3}}, {{3, 2}}, {{1, 1}, {3, 8}}, {}};
  vector<int> km(4, INT_MAX);
  auto worse = [&](int a, int b) { return km[a] > km[b] || (km[a] == km[b] && a > b); };
  vector<int> open = {0};
  km[0] = 0;
  while (!open.empty()) {
    auto it = min_element(open.begin(), open.end(), [&](int a, int b) { return worse(b, a); });
    int u = *it;
    open.erase(it);
    for (auto [v, w] : road[u])
      if (km[u] + w < km[v]) {
        if (km[v] == INT_MAX) open.push_back(v);
        km[v] = km[u] + w;
      }
  }
  for (int k : km) cout << k << " ";
}

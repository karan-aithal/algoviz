// expect: euler-path
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<multiset<int>> g(4);
vector<int> tour;
void visit(int u) {
  while (!g[u].empty()) {
    int v = *g[u].begin();
    g[u].erase(g[u].begin());
    g[v].erase(g[v].find(u));
    visit(v);
  }
  tour.push_back(u);
}
int main() {
  for (auto [a, b] : vector<pair<int, int>>{{0, 1}, {1, 2}, {2, 0}, {2, 3}, {3, 0}, {0, 2}}) g[a].insert(b), g[b].insert(a);
  visit(0);
  for (int t : tour) cout << t << " ";
}

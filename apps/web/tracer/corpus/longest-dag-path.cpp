// expect: topological-sort
// allow: dp,bfs,dfs
#include <bits/stdc++.h>
using namespace std;
vector<pair<int, int>> out[6];
bool done[6];
vector<int> order;
void visit(int u) {
  done[u] = true;
  for (auto [v, w] : out[u]) if (!done[v]) visit(v);
  order.push_back(u);
}
int main() {
  out[0] = {{1, 5}, {2, 3}}; out[1] = {{3, 6}, {2, 2}}; out[2] = {{4, 4}, {3, 7}}; out[3] = {{5, 1}}; out[4] = {{5, 2}};
  for (int i = 0; i < 6; i++) if (!done[i]) visit(i);
  reverse(order.begin(), order.end());
  vector<int> far(6, 0);
  for (int u : order) for (auto [v, w] : out[u]) far[v] = max(far[v], far[u] + w);
  cout << far[5];
}

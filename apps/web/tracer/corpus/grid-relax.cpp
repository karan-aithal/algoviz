// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  int toll[3][4] = {{1, 3, 1, 2}, {1, 5, 1, 9}, {4, 2, 1, 1}};
  int cost[3][4];
  fill(&cost[0][0], &cost[0][0] + 12, 1 << 20);
  using T = tuple<int, int, int>;
  priority_queue<T, vector<T>, greater<>> open;
  open.emplace(cost[0][0] = toll[0][0], 0, 0);
  while (!open.empty()) {
    auto [d, r, c] = open.top();
    open.pop();
    if (d != cost[r][c]) continue;
    for (int k = 0; k < 4; k++) {
      int y = r + (k == 0) - (k == 1), x = c + (k == 2) - (k == 3);
      if (y < 0 || y > 2 || x < 0 || x > 3) continue;
      if (d + toll[y][x] < cost[y][x]) open.emplace(cost[y][x] = d + toll[y][x], y, x);
    }
  }
  cout << cost[2][3];
}

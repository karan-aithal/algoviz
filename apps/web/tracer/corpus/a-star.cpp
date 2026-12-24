// expect: a-star
// allow: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> g = {"....", ".##.", "....", "#.#."};
  int R = 4, C = 4;
  auto h = [&](int r, int c) { return abs(R - 1 - r) + abs(C - 1 - c); };
  vector<vector<int>> cost(R, vector<int>(C, 1e9));
  priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> open;
  cost[0][0] = 0;
  open.push({h(0, 0), 0, 0});
  int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
  while (!open.empty()) {
    auto [f, r, c] = open.top();
    open.pop();
    if (r == R - 1 && c == C - 1) break;
    for (int k = 0; k < 4; k++) {
      int nr = r + dr[k], nc = c + dc[k];
      if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] == '#') continue;
      int ng = cost[r][c] + 1;
      if (ng < cost[nr][nc]) {
        cost[nr][nc] = ng;
        open.push({ng + h(nr, nc), nr, nc});
      }
    }
  }
  cout << cost[R - 1][C - 1];
}

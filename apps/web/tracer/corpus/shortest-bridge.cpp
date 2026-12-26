// expect: bfs,dfs
#include <bits/stdc++.h>
using namespace std;
vector<string> m = {"11000", "10000", "00011", "00001"};
queue<pair<int, int>> shore;
void sink(int r, int c) {
  if (r < 0 || r >= 4 || c < 0 || c >= 5 || m[r][c] != '1') return;
  m[r][c] = '2';
  shore.push({r, c});
  sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
}
int main() {
  sink(0, 0);
  int steps = 0, dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
  while (!shore.empty()) {
    for (int n = shore.size(); n > 0; n--) {
      auto [r, c] = shore.front(); shore.pop();
      for (int d = 0; d < 4; d++) {
        int y = r + dr[d], x = c + dc[d];
        if (y < 0 || y >= 4 || x < 0 || x >= 5 || m[y][x] == '2') continue;
        if (m[y][x] == '1') { cout << steps; return 0; }
        m[y][x] = '2';
        shore.push({y, x});
      }
    }
    steps++;
  }
}

// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> wall = {{0, 0, 1}, {1, 0, 0}, {1, 1, 0}};
  queue<tuple<int, int, int>> q;
  q.push({0, 0, 0});
  wall[0][0] = 2;
  int answer = -1;
  while (!q.empty()) {
    auto [r, c, d] = q.front();
    q.pop();
    if (r == 2 && c == 2) { answer = d; break; }
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int k = 0; k < 4; k++) {
      int y = r + dr[k], x = c + dc[k];
      if (y >= 0 && x >= 0 && y < 3 && x < 3 && !wall[y][x]) { wall[y][x] = 2; q.push({y, x, d + 1}); }
    }
  }
  cout << answer;
}

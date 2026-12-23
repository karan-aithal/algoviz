// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> grid = {{0,0,0},{0,1,0},{0,0,0}};
  queue<pair<int,int>> q;
  q.push({0, 0});
  grid[0][0] = 2;
  int d[5] = {1, 0, -1, 0, 1};
  while (!q.empty()) {
    auto [r, c] = q.front(); q.pop();
    for (int k = 0; k < 4; k++) {
      int x = r + d[k], y = c + d[k + 1];
      if (x >= 0 && y >= 0 && x < 3 && y < 3 && grid[x][y] == 0) { grid[x][y] = 2; q.push({x, y}); }
    }
  }
}

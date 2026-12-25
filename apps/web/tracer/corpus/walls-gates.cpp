// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  const int INF = 99;
  vector<vector<int>> room = {{INF, -1, 0, INF}, {INF, INF, INF, -1}, {INF, -1, INF, -1}, {0, -1, INF, INF}};
  queue<pair<int, int>> q;
  for (int i = 0; i < 4; i++)
    for (int j = 0; j < 4; j++)
      if (room[i][j] == 0) q.emplace(i, j);
  int d[5] = {0, 1, 0, -1, 0};
  while (!q.empty()) {
    auto [i, j] = q.front();
    q.pop();
    for (int k = 0; k < 4; k++) {
      int x = i + d[k], y = j + d[k + 1];
      if (x >= 0 && x < 4 && y >= 0 && y < 4 && room[x][y] == INF) {
        room[x][y] = room[i][j] + 1;
        q.emplace(x, y);
      }
    }
  }
  cout << room[0][0];
}

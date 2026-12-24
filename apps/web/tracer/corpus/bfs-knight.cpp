// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  const int N = 6;
  int dx[] = {1, 2, 2, 1, -1, -2, -2, -1};
  int dy[] = {2, 1, -1, -2, -2, -1, 1, 2};
  vector<vector<int>> dist(N, vector<int>(N, -1));
  queue<pair<int,int>> q;
  q.push({0, 0});
  dist[0][0] = 0;
  while (!q.empty()) {
    pair<int,int> c = q.front();
    q.pop();
    if (c.first == 4 && c.second == 5) break;
    for (int k = 0; k < 8; k++) {
      int x = c.first + dx[k], y = c.second + dy[k];
      if (x < 0 || y < 0 || x >= N || y >= N || dist[x][y] != -1) continue;
      dist[x][y] = dist[c.first][c.second] + 1;
      q.push({x, y});
    }
  }
  cout << dist[4][5];
}

// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> g = {"S.#.", "..#E", "....", "#..."};
  int R = 4, C = 4;
  vector<vector<int>> dist(R, vector<int>(C, -1));
  queue<int> q;
  q.push(0);
  dist[0][0] = 0;
  while (!q.empty()) {
    int cell = q.front(), r = cell / C, c = cell % C;
    q.pop();
    if (g[r][c] == 'E') { cout << dist[r][c]; break; }
    const int step[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    for (auto& s : step) {
      int nr = r + s[0], nc = c + s[1];
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] != '#' && dist[nr][nc] == -1) {
        dist[nr][nc] = dist[r][c] + 1;
        q.push(nr * C + nc);
      }
    }
  }
}

// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Cell { int r, c, steps; };
int main() {
  vector<string> maze = {"S.#.", "..#E", "#...", "...."};
  bool been[4][4] = {};
  queue<Cell> line;
  line.push({0, 0, 0});
  been[0][0] = true;
  int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  while (line.size()) {
    Cell now = line.front(); line.pop();
    if (maze[now.r][now.c] == 'E') { cout << now.steps; break; }
    for (int k = 0; k < 4; k++) {
      int r = now.r + dr[k], c = now.c + dc[k];
      if (r < 0 || c < 0 || r > 3 || c > 3 || maze[r][c] == '#' || been[r][c]) continue;
      been[r][c] = true;
      line.push({r, c, now.steps + 1});
    }
  }
}

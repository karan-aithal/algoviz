// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  int g[3][3] = {{2, 1, 1}, {1, 1, 0}, {0, 1, 1}};
  vector<pair<int,int>> wave;
  for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) if (g[r][c] == 2) wave.emplace_back(r, c);
  int t = 0;
  while (true) {
    vector<pair<int,int>> next;
    for (auto [r, c] : wave) {
      for (auto [dr, dc] : {pair{0, 1}, {1, 0}, {0, -1}, {-1, 0}}) {
        int y = r + dr, x = c + dc;
        if (y < 0 || x < 0 || y > 2 || x > 2 || g[y][x] != 1) continue;
        g[y][x] = 2;
        next.emplace_back(y, x);
      }
    }
    if (next.empty()) break;
    wave = move(next);
    t++;
  }
  cout << t;
}

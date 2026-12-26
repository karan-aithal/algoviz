// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> forest = {"T.TT", "TTT.", ".TFT", "TT.T"};
  vector<pair<int, int>> burning;
  for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) if (forest[r][c] == 'F') burning.push_back({r, c});
  int hours = 0;
  while (true) {
    vector<pair<int, int>> next;
    for (auto [r, c] : burning)
      for (auto [dr, dc] : {pair{0, 1}, {1, 0}, {0, -1}, {-1, 0}}) {
        int y = r + dr, x = c + dc;
        if (y < 0 || x < 0 || y > 3 || x > 3 || forest[y][x] != 'T') continue;
        forest[y][x] = 'F';
        next.push_back({y, x});
      }
    if (next.empty()) break;
    burning = next;
    hours++;
  }
  cout << hours;
}

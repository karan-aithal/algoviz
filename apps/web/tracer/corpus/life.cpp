// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{0, 1, 0, 0}, {0, 1, 0, 0}, {0, 1, 0, 0}, {0, 0, 0, 0}};
  auto next = g;
  for (int r = 0; r < 4; r++)
    for (int c = 0; c < 4; c++) {
      int n = 0;
      for (int y = max(0, r - 1); y <= min(3, r + 1); y++)
        for (int x = max(0, c - 1); x <= min(3, c + 1); x++)
          if (y != r || x != c) n += g[y][x];
      next[r][c] = n == 3 || (n == 2 && g[r][c]);
    }
  g = next;
  for (auto& row : g) for (int x : row) cout << x;
}

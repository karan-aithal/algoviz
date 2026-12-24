// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{0, 1, 0}, {0, 1, 0}, {0, 1, 0}};
  vector<vector<int>> h = g;
  for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
      int live = 0;
      for (int a = max(0, r - 1); a <= min(2, r + 1); a++)
        for (int b = max(0, c - 1); b <= min(2, c + 1); b++)
          if (a != r || b != c) live += g[a][b];
      h[r][c] = live == 3 || (live == 2 && g[r][c]);
    }
  }
  cout << h[1][0] << h[1][1] << h[1][2];
}

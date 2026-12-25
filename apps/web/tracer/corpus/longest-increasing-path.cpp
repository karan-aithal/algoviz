// expect: dp,dfs
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> g = {{9, 9, 4}, {6, 6, 8}, {2, 1, 1}};
int memo[3][3];
int climb(int r, int c) {
  if (memo[r][c]) return memo[r][c];
  int best = 1;
  int d[4][2] = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
  for (auto& s : d) {
    int x = r + s[0], y = c + s[1];
    if (x < 0 || y < 0 || x > 2 || y > 2 || g[x][y] <= g[r][c]) continue;
    best = max(best, 1 + climb(x, y));
  }
  return memo[r][c] = best;
}
int main() {
  int ans = 0;
  for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) ans = max(ans, climb(r, c));
  cout << ans;
}

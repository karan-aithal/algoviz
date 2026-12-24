// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
int g[4][4] = {{1, 0, 0, 4}, {0, 0, 1, 0}, {0, 1, 0, 0}, {4, 0, 0, 1}};
bool ok(int r, int c, int v) {
  for (int i = 0; i < 4; i++) {
    if (g[r][i] == v || g[i][c] == v) return false;
  }
  int br = r / 2 * 2, bc = c / 2 * 2;
  for (int i = 0; i < 2; i++)
    for (int j = 0; j < 2; j++)
      if (g[br + i][bc + j] == v) return false;
  return true;
}
bool solve(int k) {
  if (k == 16) return true;
  int r = k / 4, c = k % 4;
  if (g[r][c]) return solve(k + 1);
  for (int v = 1; v <= 4; v++) {
    if (!ok(r, c, v)) continue;
    g[r][c] = v;
    if (solve(k + 1)) return true;
    g[r][c] = 0;
  }
  return false;
}
int main() {
  solve(0);
  for (auto& row : g) { for (int x : row) cout << x; cout << "\n"; }
}

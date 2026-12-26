// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int n = 3, sq[3][3];
bool fits(int r, int c, int v) {
  for (int i = 0; i < n; i++) if (sq[r][i] == v || sq[i][c] == v) return false;
  return true;
}
int count_ = 0;
void solve(int cell) {
  if (cell == n * n) { count_++; return; }
  int r = cell / n, c = cell % n;
  for (int v = 1; v <= n; v++)
    if (fits(r, c, v)) {
      sq[r][c] = v;
      solve(cell + 1);
      sq[r][c] = 0;
    }
}
int main() { sq[0][0] = 1; solve(1); cout << count_; }

// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int m[4][4] = {{1, 0, 0, 0}, {1, 1, 0, 1}, {0, 1, 0, 0}, {1, 1, 1, 1}};
int way[4][4];
bool go(int r, int c) {
  if (r == 3 && c == 3) { way[r][c] = 1; return true; }
  if (r > 3 || c > 3 || r < 0 || c < 0 || !m[r][c] || way[r][c]) return false;
  way[r][c] = 1;
  if (go(r, c + 1)) return true;
  if (go(r + 1, c)) return true;
  if (go(r, c - 1)) return true;
  way[r][c] = 0;
  return false;
}
int main() {
  cout << go(0, 0);
}

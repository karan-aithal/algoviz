// expect: bipartite-matching
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
bool can[3][3] = {{1, 1, 0}, {1, 0, 0}, {0, 1, 1}};
int matchOf[3];
bool seen[3];
bool tryRow(int r) {
  for (int c = 0; c < 3; c++) {
    if (can[r][c] && !seen[c]) {
      seen[c] = true;
      if (matchOf[c] < 0 || tryRow(matchOf[c])) { matchOf[c] = r; return true; }
    }
  }
  return false;
}
int main() {
  memset(matchOf, -1, sizeof matchOf);
  int total = 0;
  for (int r = 0; r < 3; r++) {
    memset(seen, 0, sizeof seen);
    total += tryRow(r);
  }
  cout << total;
}

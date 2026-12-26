// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int dig(vector<vector<int>>& mine, int r, int c) {
  if (r < 0 || c < 0 || r >= (int)mine.size() || c >= (int)mine[0].size() || mine[r][c] == 0) return 0;
  int here = mine[r][c];
  mine[r][c] = 0;
  int best = max({dig(mine, r + 1, c), dig(mine, r - 1, c), dig(mine, r, c + 1), dig(mine, r, c - 1)});
  mine[r][c] = here;
  return here + best;
}
int main() {
  vector<vector<int>> mine = {{0, 6, 0}, {5, 8, 7}, {0, 9, 0}};
  int best = 0;
  for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) best = max(best, dig(mine, r, c));
  cout << best;
}

// expect: dfs
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> h = {{1, 2, 2, 3}, {3, 2, 3, 4}, {2, 4, 5, 3}};
void climb(int r, int c, vector<vector<bool>>& wet, int from) {
  if (r < 0 || c < 0 || r == 3 || c == 4 || wet[r][c] || h[r][c] < from) return;
  wet[r][c] = true;
  static const int d[5] = {0, 1, 0, -1, 0};
  for (int k = 0; k < 4; k++) climb(r + d[k], c + d[k + 1], wet, h[r][c]);
}
int main() {
  vector<vector<bool>> west(3, vector<bool>(4)), east = west;
  for (int r = 0; r < 3; r++) { climb(r, 0, west, 0); climb(r, 3, east, 0); }
  for (int c = 0; c < 4; c++) { climb(0, c, west, 0); climb(2, c, east, 0); }
  int both = 0;
  for (int r = 0; r < 3; r++) for (int c = 0; c < 4; c++) both += west[r][c] && east[r][c];
  cout << both;
}

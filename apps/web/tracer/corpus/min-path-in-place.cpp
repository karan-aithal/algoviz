// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{1, 3, 1}, {1, 5, 1}, {4, 2, 1}};
  for (int r = 0; r < 3; r++)
    for (int c = 0; c < 3; c++) {
      if (r == 0 && c == 0) continue;
      int up = r ? g[r - 1][c] : INT_MAX;
      int left = c ? g[r][c - 1] : INT_MAX;
      g[r][c] += min(up, left);
    }
  cout << g[2][2];
}

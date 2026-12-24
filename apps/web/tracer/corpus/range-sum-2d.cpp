// expect: prefix-sum
// allow: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> m = {{3, 0, 1}, {5, 6, 3}, {1, 2, 0}};
  int p[4][4] = {};
  for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
      p[r + 1][c + 1] = m[r][c] + p[r][c + 1] + p[r + 1][c] - p[r][c];
    }
  }
  cout << p[3][3] - p[1][3] - p[3][1] + p[1][1];
}

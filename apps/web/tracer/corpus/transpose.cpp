// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[2][3] = {{1, 2, 3}, {4, 5, 6}}, t[3][2];
  for (int r = 0; r < 2; r++) for (int c = 0; c < 3; c++) t[c][r] = m[r][c];
  for (auto& row : t) { for (int x : row) cout << x << ' '; cout << '\n'; }
}

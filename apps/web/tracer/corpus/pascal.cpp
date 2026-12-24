// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> t(6);
  for (int r = 0; r < 6; r++) {
    t[r].assign(r + 1, 1);
    for (int c = 1; c < r; c++) {
      t[r][c] = t[r - 1][c - 1] + t[r - 1][c];
    }
  }
  cout << t[5][2];
}

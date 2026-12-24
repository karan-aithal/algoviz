// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> t = {{2}, {3, 4}, {6, 5, 7}, {4, 1, 8, 3}};
  for (int r = t.size() - 2; r >= 0; r--) {
    for (int c = 0; c <= r; c++) {
      t[r][c] += min(t[r + 1][c], t[r + 1][c + 1]);
    }
  }
  cout << t[0][0];
}

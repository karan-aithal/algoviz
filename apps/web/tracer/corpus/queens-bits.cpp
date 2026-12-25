// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
int count(int n, int row, int cols, int d1, int d2) {
  if (row == n) return 1;
  int ways = 0;
  for (int c = 0; c < n; c++) {
    int bit = 1 << c;
    if ((cols | d1 | d2) & bit) continue;
    ways += count(n, row + 1, cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1);
  }
  return ways;
}
int main() { cout << count(4, 0, 0, 0, 0); }

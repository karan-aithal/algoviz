// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double t[2][4] = {{21.5, 19, 23, 25}, {18, 17.5, 20, 22}};
  double hi = -1e9, lo = 1e9, sum = 0;
  for (int r = 0; r < 2; r++) {
    for (int c = 0; c < 4; c++) {
      hi = max(hi, t[r][c]);
      lo = min(lo, t[r][c]);
      sum += t[r][c];
    }
  }
  cout << hi << " " << lo << " " << sum / 8;
}

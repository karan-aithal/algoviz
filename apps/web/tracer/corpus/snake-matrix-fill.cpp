// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[3][4], k = 1;
  for (int r = 0; r < 3; r++) {
    if (r % 2 == 0) for (int c = 0; c < 4; c++) m[r][c] = k++;
    else for (int c = 3; c >= 0; c--) m[r][c] = k++;
  }
  for (auto& row : m) { for (int x : row) cout << x << "\t"; cout << "\n"; }
}

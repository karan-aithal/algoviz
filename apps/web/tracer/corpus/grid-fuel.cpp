// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int f[4][4] = {{2, 8, 3, 1}, {4, 1, 9, 2}, {7, 2, 1, 5}, {3, 6, 2, 1}};
  for (int s = 1; s < 4; s++) { f[0][s] += f[0][s - 1]; f[s][0] += f[s - 1][0]; }
  for (int r = 1; r < 4; r++)
    for (int c = 1; c < 4; c++) f[r][c] += min(f[r - 1][c], f[r][c - 1]);
  cout << f[3][3];
}

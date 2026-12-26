// expect: gaussian-elimination
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<double>> m = {{2, 1, -1, 8}, {-3, -1, 2, -11}, {-2, 1, 2, -3}};
  int n = 3;
  for (int c = 0; c < n; c++) {
    int p = c;
    for (int r = c + 1; r < n; r++) if (fabs(m[r][c]) > fabs(m[p][c])) p = r;
    swap(m[c], m[p]);
    for (int r = c + 1; r < n; r++) {
      double f = m[r][c] / m[c][c];
      for (int k = c; k <= n; k++) m[r][k] -= f * m[c][k];
    }
  }
  vector<double> x(n);
  for (int r = n - 1; r >= 0; r--) {
    double s = m[r][n];
    for (int k = r + 1; k < n; k++) s -= m[r][k] * x[k];
    x[r] = s / m[r][r];
  }
  for (double v : x) cout << v << " ";
}

// expect: gaussian-elimination
#include <bits/stdc++.h>
using namespace std;
const int N = 2;
int main() {
  double a[N][2 * N] = {{4, 7, 1, 0}, {2, 6, 0, 1}};
  for (int i = 0; i < N; i++) {
    double lead = a[i][i];
    for (int j = 0; j < 2 * N; j++) a[i][j] /= lead;
    for (int r = 0; r < N; r++) {
      if (r == i) continue;
      double times = a[r][i];
      for (int j = 0; j < 2 * N; j++) a[r][j] -= times * a[i][j];
    }
  }
  for (int i = 0; i < N; i++) cout << a[i][2] << " " << a[i][3] << "\n";
}

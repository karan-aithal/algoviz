// expect: spiral
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
  int k = 0, l = 0, m = 3, n = 4;
  while (k < m && l < n) {
    for (int i = l; i < n; ++i) cout << a[k][i] << " ";
    k++;
    for (int i = k; i < m; ++i) cout << a[i][n - 1] << " ";
    n--;
    if (k < m) {
      for (int i = n - 1; i >= l; --i) cout << a[m - 1][i] << " ";
      m--;
    }
    if (l < n) {
      for (int i = m - 1; i >= k; --i) cout << a[i][l] << " ";
      l++;
    }
  }
}

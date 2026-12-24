// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "aab", b = "axy", c = "aaxaby";
  int n = a.size(), m = b.size();
  bool ok[4][4] = {};
  ok[0][0] = true;
  for (int i = 0; i <= n; i++) {
    for (int j = 0; j <= m; j++) {
      if (i > 0 && a[i - 1] == c[i + j - 1] && ok[i - 1][j]) ok[i][j] = true;
      if (j > 0 && b[j - 1] == c[i + j - 1] && ok[i][j - 1]) ok[i][j] = true;
    }
  }
  cout << ok[n][m];
}

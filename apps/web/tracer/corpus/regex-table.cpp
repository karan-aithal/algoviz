// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "aab", p = "c*a*b";
  int n = s.size(), m = p.size();
  vector<vector<char>> ok(n + 1, vector<char>(m + 1, 0));
  ok[0][0] = 1;
  for (int j = 2; j <= m; j++) if (p[j - 1] == '*') ok[0][j] = ok[0][j - 2];
  for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
      if (p[j - 1] == '*') {
        ok[i][j] = ok[i][j - 2];
        if (p[j - 2] == s[i - 1] || p[j - 2] == '.') ok[i][j] = ok[i][j] || ok[i - 1][j];
      } else {
        ok[i][j] = ok[i - 1][j - 1] && (p[j - 1] == s[i - 1] || p[j - 1] == '.');
      }
    }
  }
  cout << (ok[n][m] ? "yes" : "no");
}

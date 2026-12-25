// expect: dp
#include <bits/stdc++.h>
using namespace std;
bool isMatch(string s, string p) {
  int m = s.size(), n = p.size();
  vector<vector<bool>> ok(m + 1, vector<bool>(n + 1, false));
  ok[0][0] = true;
  for (int j = 1; j <= n && p[j - 1] == '*'; j++) ok[0][j] = true;
  for (int i = 1; i <= m; i++)
    for (int j = 1; j <= n; j++) {
      if (p[j - 1] == '*') ok[i][j] = ok[i - 1][j] || ok[i][j - 1];
      else ok[i][j] = ok[i - 1][j - 1] && (p[j - 1] == '?' || p[j - 1] == s[i - 1]);
    }
  return ok[m][n];
}
int main() { cout << isMatch("adceb", "*a*b"); }

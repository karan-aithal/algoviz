// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "babad";
  int n = s.size(), from = 0, len = 1;
  vector<vector<bool>> pal(n, vector<bool>(n, false));
  for (int i = 0; i < n; i++) pal[i][i] = true;
  for (int L = 2; L <= n; L++) {
    for (int i = 0; i + L - 1 < n; i++) {
      int j = i + L - 1;
      if (s[i] == s[j] && (L == 2 || pal[i + 1][j - 1])) {
        pal[i][j] = true;
        if (L > len) { from = i; len = L; }
      }
    }
  }
  cout << s.substr(from, len);
}

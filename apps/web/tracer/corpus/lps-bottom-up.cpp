// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "bbbab";
  int n = s.length();
  int t[10][10] = {};
  for (int i = n - 1; i >= 0; i--) {
    t[i][i] = 1;
    for (int j = i + 1; j < n; j++) {
      if (s[i] == s[j]) t[i][j] = 2 + t[i + 1][j - 1];
      else t[i][j] = max(t[i + 1][j], t[i][j - 1]);
    }
  }
  cout << t[0][n - 1];
}

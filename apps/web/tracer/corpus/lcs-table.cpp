// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "abcde", t = "bdxe";
  vector<vector<int>> L(s.size() + 1, vector<int>(t.size() + 1));
  for (int i = 1; i <= s.size(); i++) {
    for (int j = 1; j <= t.size(); j++) {
      if (s[i - 1] == t[j - 1]) L[i][j] = 1 + L[i - 1][j - 1];
      else L[i][j] = max(L[i - 1][j], L[i][j - 1]);
    }
  }
  cout << L[s.size()][t.size()];
}

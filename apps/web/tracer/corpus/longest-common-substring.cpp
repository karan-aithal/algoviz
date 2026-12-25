// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "zabcdy", b = "xabcdz";
  int best = 0, endAt = 0;
  vector<vector<int>> len(a.size() + 1, vector<int>(b.size() + 1));
  for (int i = 1; i <= a.size(); ++i)
    for (int j = 1; j <= b.size(); ++j)
      if (a[i - 1] == b[j - 1]) {
        len[i][j] = 1 + len[i - 1][j - 1];
        if (len[i][j] > best) best = len[i][j], endAt = i;
      }
  cout << a.substr(endAt - best, best);
}

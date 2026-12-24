// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> d = {10, 30, 5, 60, 20};
  int n = d.size() - 1;
  vector<vector<int>> m(n, vector<int>(n, 0));
  for (int len = 2; len <= n; len++) {
    for (int i = 0; i + len <= n; i++) {
      int j = i + len - 1;
      int best = INT_MAX;
      for (int k = i; k < j; k++) {
        int c = m[i][k] + m[k + 1][j] + d[i] * d[k + 1] * d[j + 1];
        if (c < best) best = c;
      }
      m[i][j] = best;
    }
  }
  cout << m[0][n - 1];
}

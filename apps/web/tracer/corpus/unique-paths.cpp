// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m = 3, n = 7;
  vector<vector<int>> dp(m, vector<int>(n, 1));
  for (int r = 1; r < m; r++)
    for (int col = 1; col < n; col++)
      dp[r][col] = dp[r - 1][col] + dp[r][col - 1];
  cout << dp[m - 1][n - 1];
}

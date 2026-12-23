// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 3, 1, 5, 8, 1};
  int n = a.size();
  vector<vector<int>> dp(n, vector<int>(n, 0));
  for (int len = 2; len < n; len++)
    for (int l = 0; l + len < n; l++) {
      int r = l + len;
      for (int m = l + 1; m < r; m++)
        dp[l][r] = max(dp[l][r], dp[l][m] + dp[m][r] + a[l] * a[m] * a[r]);
    }
  cout << dp[0][n - 1];
}

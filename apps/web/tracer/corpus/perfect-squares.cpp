// expect: dp
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
  int numSquares(int n) {
    vector<int> dp(n + 1);
    for (int i = 1; i <= n; i++) {
      int best = i;
      for (int j = 1; j * j <= i; j++) best = min(best, dp[i - j * j] + 1);
      dp[i] = best;
    }
    return dp[n];
  }
};
int main() { cout << Solution().numSquares(12); }

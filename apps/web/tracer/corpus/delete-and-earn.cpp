// expect: dp
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {2, 2, 3, 3, 3, 4, 6};
  vector<int> points(8, 0);
  for (int n : nums) points[n] += n;
  vector<int> dp(8);
  dp[0] = points[0];
  dp[1] = max(points[0], points[1]);
  for (int i = 2; i < 8; i++) dp[i] = max(dp[i - 1], dp[i - 2] + points[i]);
  cout << dp[7];
}

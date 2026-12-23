// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int amount = 5;
  vector<int> coins = {1, 2, 5};
  vector<int> dp(amount + 1, 0);
  dp[0] = 1;
  for (int coin : coins)
    for (int a = coin; a <= amount; a++)
      dp[a] += dp[a - coin];
  cout << dp[amount];
}

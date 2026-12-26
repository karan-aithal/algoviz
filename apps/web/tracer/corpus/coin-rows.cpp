// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int coins[] = {1, 3, 4}, target = 6;
  vector<vector<int>> t(4, vector<int>(target + 1, 99));
  for (int i = 0; i < 4; i++) t[i][0] = 0;
  for (int i = 1; i <= 3; i++)
    for (int s = 1; s <= target; s++) {
      t[i][s] = t[i - 1][s];
      if (s >= coins[i - 1]) t[i][s] = min(t[i][s], 1 + t[i][s - coins[i - 1]]);
    }
  cout << t[3][target];
}

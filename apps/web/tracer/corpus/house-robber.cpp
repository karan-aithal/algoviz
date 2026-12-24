// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> money = {2, 7, 9, 3, 1};
  int n = money.size();
  vector<int> best(n);
  best[0] = money[0];
  best[1] = max(money[0], money[1]);
  for (int i = 2; i < n; i++) best[i] = max(best[i - 1], best[i - 2] + money[i]);
  cout << best[n - 1];
}

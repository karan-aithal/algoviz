// expect: dp
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> days = {1, 4, 6, 7, 8, 20};
  vector<int> cost(21);
  set<int> travel(days.begin(), days.end());
  for (int d = 1; d <= 20; d++) {
    if (!travel.count(d)) { cost[d] = cost[d - 1]; continue; }
    cost[d] = min({cost[d - 1] + 2, cost[max(0, d - 7)] + 7, cost[max(0, d - 30)] + 15});
  }
  cout << cost[20];
}

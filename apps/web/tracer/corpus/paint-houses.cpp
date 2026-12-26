// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> cost = {{17, 2, 17}, {16, 16, 5}, {14, 3, 19}, {3, 10, 8}};
  for (size_t i = 1; i < cost.size(); i++) {
    cost[i][0] += min(cost[i - 1][1], cost[i - 1][2]);
    cost[i][1] += min(cost[i - 1][0], cost[i - 1][2]);
    cost[i][2] += min(cost[i - 1][0], cost[i - 1][1]);
  }
  cout << *min_element(cost.back().begin(), cost.back().end());
}

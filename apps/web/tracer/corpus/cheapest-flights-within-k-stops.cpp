// expect: bellman-ford
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 4, src = 0, dst = 3, k = 1;
  vector<vector<int>> flights = {{0,1,100},{1,2,100},{2,0,100},{1,3,100},{2,3,200}};
  vector<int> cost(n, 1000000);
  cost[src] = 0;
  for (int i = 0; i <= k; i++) {
    vector<int> next = cost;
    for (auto& f : flights)
      next[f[1]] = min(next[f[1]], cost[f[0]] + f[2]);
    cost = next;
  }
  cout << cost[dst];
}

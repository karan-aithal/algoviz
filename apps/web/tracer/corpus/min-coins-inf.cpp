// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  const int INF = 1e9;
  vector<int> coins = {1, 4, 5};
  int target = 8;
  vector<int> need(target + 1, INF);
  need[0] = 0;
  for (int s = 1; s <= target; s++) {
    for (int c : coins) {
      if (c <= s && need[s - c] + 1 < need[s]) {
        need[s] = need[s - c] + 1;
      }
    }
  }
  cout << need[target];
}

// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 4, 5, 2};
  int goal = 9;
  vector<bool> can(goal + 1, false);
  can[0] = true;
  for (int x : a) {
    for (int s = goal; s >= x; s--) {
      can[s] = can[s] || can[s - x];
    }
  }
  cout << can[goal];
}

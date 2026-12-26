// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> cost = {4, 2, 9, 1, 7};
  vector<int> rest(cost.size() + 1);
  for (int i = cost.size() - 1; i >= 0; i--) rest[i] = rest[i + 1] + cost[i];
  int l = 1, r = 3;
  cout << rest[l] - rest[r + 1];
}

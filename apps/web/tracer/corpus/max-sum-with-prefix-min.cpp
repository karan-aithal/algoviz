// expect: kadane
// allow: prefix-sum,dp,running-best
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
  int sum = 0, best = INT_MIN;
  for (int i = 0; i < (int)a.size(); i++) {
    sum = sum > 0 ? sum + a[i] : a[i];
    if (sum > best) best = sum;
  }
  cout << best;
}

// expect: bitmask-subsets
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 5, 7};
  int n = a.size(), hits = 0;
  for (int mask = 0; mask < (1 << n); mask++) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
      if (mask & (1 << i)) sum += a[i];
    }
    if (sum % 2 == 0) hits++;
  }
  cout << hits;
}

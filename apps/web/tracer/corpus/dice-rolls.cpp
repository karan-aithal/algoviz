// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 3, k = 6, target = 9;
  vector<long> ways(target + 1);
  ways[0] = 1;
  while (n--) {
    vector<long> next(target + 1);
    for (int t = 1; t <= target; t++)
      for (int f = 1; f <= k && f <= t; f++)
        next[t] += ways[t - f];
    ways = next;
  }
  cout << ways[target];
}

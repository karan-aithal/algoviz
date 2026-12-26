// expect: kadane
// allow: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {5, -3, 5, -8, 4};
  int hi = 0, lo = 0, best = a[0], worst = a[0], sum = 0;
  for (int x : a) {
    hi = max(hi + x, x);
    best = max(best, hi);
    lo = min(lo + x, x);
    worst = min(worst, lo);
    sum += x;
  }
  cout << (best > 0 ? max(best, sum - worst) : best);
}

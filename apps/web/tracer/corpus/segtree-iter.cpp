// expect: segment-tree
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 4;
  vector<int> t = {0, 0, 0, 0, 5, 2, 8, 3};
  for (int i = n - 1; i > 0; --i) {
    t[i] = min(t[i << 1], t[i << 1 | 1]);
  }
  int best = INT_MAX;
  for (int l = 1 + n, r = 4 + n; l < r; l /= 2, r /= 2) {
    if (l & 1) best = min(best, t[l++]);
    if (r & 1) best = min(best, t[--r]);
  }
  cout << best;
}

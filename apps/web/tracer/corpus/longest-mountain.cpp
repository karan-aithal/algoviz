// expect: 
// allow: two-pointers,running-best
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {2, 1, 4, 7, 3, 2, 5};
  int best = 0;
  for (int i = 1; i + 1 < h.size(); i++) {
    if (h[i] > h[i - 1] && h[i] > h[i + 1]) {
      int l = i, r = i;
      while (l > 0 && h[l - 1] < h[l]) l--;
      while (r + 1 < h.size() && h[r + 1] < h[r]) r++;
      best = max(best, r - l + 1);
    }
  }
  cout << best;
}

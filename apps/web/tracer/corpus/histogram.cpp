// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {2, 1, 5, 6, 2, 3, 0};
  vector<int> s;
  int best = 0;
  for (int i = 0; i < h.size(); i++) {
    while (!s.empty() && h[s.back()] >= h[i]) {
      int tall = h[s.back()];
      s.pop_back();
      int from = s.empty() ? -1 : s.back();
      best = max(best, tall * (i - from - 1));
    }
    s.push_back(i);
  }
  cout << best;
}

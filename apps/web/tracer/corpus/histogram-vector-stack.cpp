// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {2, 1, 5, 6, 2, 3};
  h.push_back(0);
  vector<int> idx;
  int best = 0;
  for (int i = 0; i < h.size(); i++) {
    while (!idx.empty() && h[idx.back()] >= h[i]) {
      int top = idx.back();
      idx.pop_back();
      int left = idx.empty() ? -1 : idx.back();
      best = max(best, h[top] * (i - left - 1));
    }
    idx.push_back(i);
  }
  cout << best;
}

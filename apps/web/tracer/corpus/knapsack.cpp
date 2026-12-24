// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int wt[] = {1, 3, 4, 5}, val[] = {1, 4, 5, 7};
  int W = 7;
  vector<int> best(W + 1, 0);
  for (int i = 0; i < 4; i++) {
    for (int c = W; c >= wt[i]; c--) {
      best[c] = max(best[c], best[c - wt[i]] + val[i]);
    }
  }
  cout << best[W];
}

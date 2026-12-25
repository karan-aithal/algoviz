// expect: dp
#include <bits/stdc++.h>
using namespace std;
int unbounded(int W, const vector<int>& wt, const vector<int>& val) {
  vector<int> table(W + 1, 0);
  for (int w = 1; w <= W; w++) {
    for (size_t i = 0; i < wt.size(); i++) {
      if (wt[i] <= w) table[w] = max(table[w], val[i] + table[w - wt[i]]);
    }
  }
  return table[W];
}
int main() { cout << unbounded(9, {2, 3, 5}, {3, 5, 9}); }

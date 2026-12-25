// expect: dp
#include <bits/stdc++.h>
using namespace std;
int rob(vector<int> a, int from, int to) {
  int take = 0, skip = 0;
  for (int i = from; i <= to; i++) {
    int best = max(skip + a[i], take);
    skip = take;
    take = best;
  }
  return take;
}
int main() {
  vector<int> a = {2, 7, 9, 3, 1, 5};
  cout << max(rob(a, 0, 4), rob(a, 1, 5));
}

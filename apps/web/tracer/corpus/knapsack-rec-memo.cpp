// expect: dp
#include <bits/stdc++.h>
using namespace std;
int w[] = {1, 3, 4, 5}, v[] = {1, 4, 5, 7};
int memo[5][8];
int best(int i, int cap) {
  if (i == 4) return 0;
  int& r = memo[i][cap];
  if (r != -1) return r;
  r = best(i + 1, cap);
  if (w[i] <= cap) r = max(r, v[i] + best(i + 1, cap - w[i]));
  return r;
}
int main() {
  memset(memo, -1, sizeof memo);
  cout << best(0, 7);
}

// expect: segment-tree
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int t[32], add_[32];
void push(int x) {
  for (int c : {2 * x, 2 * x + 1}) { t[c] += add_[x]; add_[c] += add_[x]; }
  add_[x] = 0;
}
void update(int x, int l, int r, int a, int b, int v) {
  if (b < l || r < a) return;
  if (a <= l && r <= b) { t[x] += v; add_[x] += v; return; }
  push(x);
  int m = (l + r) / 2;
  update(2 * x, l, m, a, b, v);
  update(2 * x + 1, m + 1, r, a, b, v);
  t[x] = max(t[2 * x], t[2 * x + 1]);
}
int query(int x, int l, int r, int a, int b) {
  if (b < l || r < a) return INT_MIN;
  if (a <= l && r <= b) return t[x];
  push(x);
  int m = (l + r) / 2;
  return max(query(2 * x, l, m, a, b), query(2 * x + 1, m + 1, r, a, b));
}
int main() {
  update(1, 0, 7, 1, 4, 3);
  update(1, 0, 7, 3, 6, 5);
  cout << query(1, 0, 7, 0, 7) << " " << query(1, 0, 7, 5, 7);
}

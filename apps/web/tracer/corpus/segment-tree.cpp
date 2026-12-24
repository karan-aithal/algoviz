// expect: segment-tree
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int t[16];
int a[] = {1, 3, 5, 7, 9, 11};
void build(int v, int l, int r) {
  if (l == r) {
    t[v] = a[l];
    return;
  }
  int m = (l + r) / 2;
  build(2 * v, l, m);
  build(2 * v + 1, m + 1, r);
  t[v] = t[2 * v] + t[2 * v + 1];
}
int sum(int v, int l, int r, int x, int y) {
  if (x > r || y < l) return 0;
  if (x <= l && r <= y) return t[v];
  int m = (l + r) / 2;
  return sum(2 * v, l, m, x, y) + sum(2 * v + 1, m + 1, r, x, y);
}
int main() {
  build(1, 0, 5);
  cout << sum(1, 0, 5, 1, 3);
}

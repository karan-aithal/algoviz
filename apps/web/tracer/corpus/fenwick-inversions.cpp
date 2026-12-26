// expect: fenwick-tree
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {5, 2, 6, 1, 4, 3}, bit(8, 0);
  int inv = 0;
  for (int i = a.size() - 1; i >= 0; i--) {
    for (int p = a[i] - 1; p > 0; p &= p - 1) inv += bit[p];
    for (int p = a[i]; p < 8; p += p & -p) bit[p]++;
  }
  cout << inv;
}

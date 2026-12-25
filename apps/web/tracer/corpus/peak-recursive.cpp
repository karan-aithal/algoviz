// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int peak(const vector<int>& a, int l, int r) {
  if (l == r) return l;
  int m = l + r >> 1;
  return a[m] > a[m + 1] ? peak(a, l, m) : peak(a, m + 1, r);
}
int main() {
  vector<int> a = {1, 3, 5, 8, 12, 9, 4, 2};
  cout << peak(a, 0, a.size() - 1);
}

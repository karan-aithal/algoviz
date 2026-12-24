// expect: sorting:Merge sort
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
void ms(vector<int>& a, int l, int r) {
  if (r - l < 2) return;
  int m = (l + r) / 2;
  ms(a, l, m);
  ms(a, m, r);
  vector<int> x(a.begin() + l, a.begin() + m), y(a.begin() + m, a.begin() + r);
  int i = 0, j = 0;
  for (int k = l; k < r; k++) {
    if (j == y.size() || (i < x.size() && x[i] <= y[j])) a[k] = x[i++];
    else a[k] = y[j++];
  }
}
int main() {
  vector<int> a = {38, 27, 43, 3, 9, 82, 10};
  ms(a, 0, 7);
  for (int x : a) cout << x << " ";
}

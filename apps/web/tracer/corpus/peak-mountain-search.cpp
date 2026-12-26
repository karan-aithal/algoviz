// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int top(const vector<int>& a, int l, int r) {
  if (l == r) return l;
  int m = (l + r) / 2;
  return a[m] < a[m + 1] ? top(a, m + 1, r) : top(a, l, m);
}
int main() {
  vector<int> a = {1, 4, 6, 9, 12, 10, 7, 3};
  cout << a[top(a, 0, a.size() - 1)];
}

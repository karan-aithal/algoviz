// expect: sorting:Quick sort
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
template <class It> void qs(It b, It e) {
  if (e - b < 2) return;
  auto pivot = *b;
  It m = partition(b, e, [&](auto& x) { return x < pivot; });
  It m2 = partition(m, e, [&](auto& x) { return !(pivot < x); });
  qs(b, m);
  qs(m2, e);
}
int main() {
  vector<int> v = {5, 9, 1, 5, 3, 8, 2};
  qs(v.begin(), v.end());
  for (int x : v) cout << x << " ";
}

// expect: sorting:Quick sort
#include <bits/stdc++.h>
using namespace std;
template <class It> void qs(It a, It b) {
  if (b - a < 2) return;
  auto pivot = *(b - 1);
  It cut = partition(a, b - 1, [&](auto& x) { return x < pivot; });
  iter_swap(cut, b - 1);
  qs(a, cut);
  qs(cut + 1, b);
}
int main() {
  vector<int> v = {6, 3, 9, 1, 8, 2, 7};
  qs(v.begin(), v.end());
  for (int x : v) cout << x << ' ';
}

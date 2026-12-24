// expect: quickselect
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int pick(vector<int>& a, int lo, int hi, int k) {
  int p = a[hi], w = lo;
  for (int i = lo; i < hi; i++)
    if (a[i] < p) swap(a[i], a[w++]);
  swap(a[w], a[hi]);
  if (w == k) return a[w];
  return w < k ? pick(a, w + 1, hi, k) : pick(a, lo, w - 1, k);
}
int main() {
  vector<int> a = {7, 10, 4, 3, 20, 15};
  cout << pick(a, 0, 5, 2);
}

// expect: sorting:Merge sort
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {8, 3, 5, 1, 9, 2, 7, 4};
  int n = v.size();
  vector<int> t(n);
  for (int w = 1; w < n; w *= 2) {
    for (int l = 0; l < n; l += 2 * w) {
      int m = min(l + w, n), r = min(l + 2 * w, n);
      int i = l, j = m, k = l;
      while (i < m && j < r) {
        if (v[i] <= v[j]) t[k++] = v[i++];
        else t[k++] = v[j++];
      }
      while (i < m) t[k++] = v[i++];
      while (j < r) t[k++] = v[j++];
    }
    v = t;
  }
  for (int x : v) cout << x << " ";
}

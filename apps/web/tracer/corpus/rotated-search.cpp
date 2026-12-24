// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int find(const vector<int>& a, int t) {
  int l = 0, r = a.size() - 1;
  while (l <= r) {
    int m = l + (r - l) / 2;
    if (a[m] == t) return m;
    if (a[l] <= a[m]) {
      if (a[l] <= t && t < a[m]) r = m - 1;
      else l = m + 1;
    } else {
      if (a[m] < t && t <= a[r]) l = m + 1;
      else r = m - 1;
    }
  }
  return -1;
}
int main() {
  vector<int> a = {4, 5, 6, 7, 8, 9, 0, 1, 2};
  cout << find(a, 1);
}

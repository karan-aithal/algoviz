// expect: sorting:Insertion sort
// allow: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {37, 23, 0, 17, 12, 72, 31};
  for (int i = 1; i < a.size(); i++) {
    int x = a[i];
    int lo = 0, hi = i;
    while (lo < hi) {
      int m = (lo + hi) / 2;
      if (a[m] <= x) lo = m + 1;
      else hi = m;
    }
    for (int j = i; j > lo; j--) a[j] = a[j - 1];
    a[lo] = x;
  }
  for (int x : a) cout << x << " ";
}

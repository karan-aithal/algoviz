// expect: sorting:Quick sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
class Sorter {
public:
  vector<int> a;
  void run(int l, int r) {
    if (l >= r) return;
    int i = l, j = r, p = a[(l + r) / 2];
    while (i <= j) {
      while (a[i] < p) i++;
      while (a[j] > p) j--;
      if (i <= j) swap(a[i++], a[j--]);
    }
    run(l, j);
    run(i, r);
  }
};
int main() { Sorter s{{5, 9, 2, 8, 1, 7, 3}}; s.run(0, 6); for (int x : s.a) cout << x << " "; }

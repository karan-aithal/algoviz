// expect: sorting:Quick sort
#include <bits/stdc++.h>
using namespace std;
void qs(vector<int>& a, int lo, int hi) {
  if (lo >= hi) return;
  int lt = lo, gt = hi, i = lo, p = a[lo];
  while (i <= gt) {
    if (a[i] < p) swap(a[lt++], a[i++]);
    else if (a[i] > p) swap(a[i], a[gt--]);
    else i++;
  }
  qs(a, lo, lt - 1);
  qs(a, gt + 1, hi);
}
int main() {
  vector<int> a = {5, 3, 8, 5, 1, 9, 5, 2};
  qs(a, 0, a.size() - 1);
  for (int x : a) cout << x << " ";
}

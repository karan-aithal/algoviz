// expect: sorting:Quick sort
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
void qs(int* a, int lo, int hi) {
  if (lo >= hi) return;
  int p = a[(lo + hi) / 2], i = lo, j = hi;
  while (i <= j) {
    while (a[i] < p) i++;
    while (a[j] > p) j--;
    if (i <= j) {
      swap(a[i], a[j]);
      i++;
      j--;
    }
  }
  qs(a, lo, j);
  qs(a, i, hi);
}
int main() {
  int a[] = {9, 3, 7, 1, 8, 2, 5};
  qs(a, 0, 6);
  for (int x : a) cout << x << " ";
}

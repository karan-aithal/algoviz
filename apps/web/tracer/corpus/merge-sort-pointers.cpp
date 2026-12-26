// expect: sorting:Merge sort
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
void msort(int* a, int* tmp, int n) {
  if (n < 2) return;
  int h = n / 2;
  msort(a, tmp, h);
  msort(a + h, tmp, n - h);
  int i = 0, j = h, k = 0;
  while (i < h || j < n) tmp[k++] = j == n || (i < h && a[i] <= a[j]) ? a[i++] : a[j++];
  copy(tmp, tmp + n, a);
}
int main() {
  int a[] = {9, 4, 7, 1, 8, 2, 6}, t[7];
  msort(a, t, 7);
  for (int x : a) cout << x << " ";
}

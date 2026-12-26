// expect: sorting:Heap sort
#include <bits/stdc++.h>
using namespace std;
void settle(int a[], int n, int root) {
  int child;
  while ((child = 2 * root + 1) < n) {
    if (child + 1 < n && a[child + 1] > a[child]) child++;
    if (a[root] >= a[child]) return;
    swap(a[root], a[child]);
    root = child;
  }
}
int main() {
  int a[] = {4, 10, 3, 5, 1, 8}, n = 6;
  for (int i = n / 2; i-- > 0;) settle(a, n, i);
  while (n > 1) { swap(a[0], a[--n]); settle(a, n, 0); }
  for (int x : a) cout << x << " ";
}

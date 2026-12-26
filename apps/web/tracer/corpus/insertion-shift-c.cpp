// expect: sorting:Insertion sort
#include <bits/stdc++.h>
using namespace std;
void order(int* a, int n) {
  if (n < 2) return;
  order(a, n - 1);
  int x = a[n - 1], j = n - 2;
  while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
  a[j + 1] = x;
}
int main() {
  int a[] = {12, 4, 9, 1, 7};
  order(a, 5);
  for (int x : a) printf("%d ", x);
}

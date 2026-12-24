// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int firstNotLess(int* a, int n, int x) {
  int lo = 0, count = n;
  while (count > 0) {
    int step = count / 2;
    int mid = lo + step;
    if (a[mid] < x) {
      lo = mid + 1;
      count -= step + 1;
    } else count = step;
  }
  return lo;
}
int main() {
  int a[] = {1, 3, 3, 5, 7, 9, 11, 14};
  cout << firstNotLess(a, 8, 9);
}

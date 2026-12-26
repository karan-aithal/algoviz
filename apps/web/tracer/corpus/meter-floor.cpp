// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int floorOf(const int* a, int n, int x) {
  int low = -1, high = n;
  while (high - low > 1) {
    int m = (low + high) >> 1;
    (a[m] <= x ? low : high) = m;
  }
  return low < 0 ? -1 : a[low];
}
int main() {
  int marks[] = {3, 8, 15, 16, 23, 42};
  cout << floorOf(marks, 6, 20) << ' ' << floorOf(marks, 6, 2);
}

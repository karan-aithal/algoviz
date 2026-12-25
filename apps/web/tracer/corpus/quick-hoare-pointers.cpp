// expect: sorting:Quick sort
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
void quick(int* a, int* b) {
  if (b - a < 2) return;
  int p = *(a + (b - a) / 2);
  int *i = a, *j = b - 1;
  while (i <= j) {
    while (*i < p) ++i;
    while (*j > p) --j;
    if (i <= j) { swap(*i, *j); ++i; --j; }
  }
  quick(a, j + 1);
  quick(i, b);
}
int main() {
  int v[] = {5, 9, 1, 7, 3, 8, 2};
  quick(v, v + 7);
  for (int x : v) cout << x << ' ';
}

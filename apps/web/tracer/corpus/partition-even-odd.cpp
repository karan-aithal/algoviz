// expect: two-pointers
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  int box[] = {3, 8, 5, 12, 6, 7, 10};
  int n = sizeof box / sizeof *box;
  int *p = box, *q = box + n - 1;
  while (p < q) {
    if (*p % 2 == 0) ++p;
    else if (*q % 2 == 1) --q;
    else { int keep = *p; *p = *q; *q = keep; }
  }
  for (int k = 0; k < n; k++) cout << box[k] << ' ';
}

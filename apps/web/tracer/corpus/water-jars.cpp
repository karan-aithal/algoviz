// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  int h[] = {4, 2, 0, 3, 2, 5};
  int *a = h, *b = h + 5, ma = 0, mb = 0, held = 0;
  while (a < b) {
    if (*a < *b) { ma = max(ma, *a); held += ma - *a; a++; }
    else { mb = max(mb, *b); held += mb - *b; b--; }
  }
  cout << held;
}

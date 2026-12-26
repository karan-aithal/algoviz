// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {5, 0, 0, 7, 0, 9, 1};
  int keep = 0;
  for (int look = 0; look < 7; look++) {
    if (a[look] == 0) continue;
    a[keep] = a[look];
    keep++;
  }
  fill(a + keep, a + 7, 0);
  for (int x : a) cout << x << " ";
}

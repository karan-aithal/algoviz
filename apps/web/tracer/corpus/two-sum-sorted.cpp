// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 3, 4, 6, 8, 11};
  int want = 10;
  int* p = &a[0];
  int* q = &a[5];
  int l = 0, r = 5;
  while (l < r) {
    int s = a[l] + a[r];
    if (s == want) break;
    if (s < want) ++l;
    else --r;
  }
  cout << a[l] << " " << a[r];
}

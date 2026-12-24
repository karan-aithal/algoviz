// expect: dutch-flag
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {2, 0, 2, 1, 1, 0, 1, 2, 0};
  int lo = 0, mid = 0, hi = a.size() - 1;
  while (mid <= hi) {
    if (a[mid] == 0) {
      swap(a[lo], a[mid]);
      lo++;
      mid++;
    } else if (a[mid] == 1) {
      mid++;
    } else {
      swap(a[mid], a[hi]);
      hi--;
    }
  }
  cout << a[0];
}

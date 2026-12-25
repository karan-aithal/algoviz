// expect: ternary-search
// allow: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 3, 8, 12, 15, 11, 9, 4, 2};
  int l = 0, r = a.size() - 1;
  while (r - l > 2) {
    int m1 = l + (r - l) / 3, m2 = r - (r - l) / 3;
    if (a[m1] < a[m2]) l = m1;
    else r = m2;
  }
  cout << *max_element(a.begin() + l, a.begin() + r + 1);
}

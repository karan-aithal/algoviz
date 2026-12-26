// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  int t[8] = {30, 38, 30, 36, 35, 40, 28, 41}, wait[8] = {}, st[8], n = 0;
  for (int d = 0; d < 8; ++d) {
    while (n && t[st[n - 1]] < t[d]) { --n; wait[st[n]] = d - st[n]; }
    st[n++] = d;
  }
  for (int w : wait) cout << w << ' ';
}

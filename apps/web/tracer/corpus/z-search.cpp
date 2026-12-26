// expect: z-function
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string p = "aba", t = "abacababa", s = p + "$" + t;
  int n = s.size();
  vector<int> z(n, 0);
  for (int i = 1, l = 0, r = 0; i < n; ++i) {
    if (i <= r) z[i] = min(r - i + 1, z[i - l]);
    while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];
    if (i + z[i] - 1 > r) l = i, r = i + z[i] - 1;
  }
  for (int i = 4; i < n; i++) if (z[i] == 3) cout << i - 4 << " ";
}

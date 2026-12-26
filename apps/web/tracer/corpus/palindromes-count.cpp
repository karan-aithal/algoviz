// expect: expand-centre
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "abaccaba";
  int total = 0;
  for (int c = 0; c < 2 * (int)s.size() - 1; c++) {
    int l = c / 2, r = l + c % 2;
    while (l >= 0 && r < (int)s.size() && s[l] == s[r]) { total++; l--; r++; }
  }
  cout << total;
}

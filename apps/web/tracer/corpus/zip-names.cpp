// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "ace", b = "bdfgh", out;
  size_t i = 0, j = 0;
  while (i < a.size() || j < b.size()) {
    if (j == b.size() || (i < a.size() && a[i] < b[j])) out += a[i++];
    else out += b[j++];
  }
  cout << out;
}

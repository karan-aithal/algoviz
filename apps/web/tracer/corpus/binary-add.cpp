// expect: 
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "1011", b = "110", out;
  int i = a.size() - 1, j = b.size() - 1, carry = 0;
  while (i >= 0 || j >= 0 || carry) {
    int s = carry;
    if (i >= 0) s += a[i--] - '0';
    if (j >= 0) s += b[j--] - '0';
    out += char('0' + s % 2);
    carry = s / 2;
  }
  reverse(out.begin(), out.end());
  cout << out;
}

// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int x = 5, y = 5, lo = 0, hi = 9;
  for (char c : string("LLUURRRRRDD")) {
    if (c == 'L') x = max(lo, x - 1);
    if (c == 'R') x = min(hi, x + 1);
    if (c == 'U') y = max(lo, y - 2);
    if (c == 'D') y = min(hi, y + 2);
  }
  cout << x << ',' << y;
}

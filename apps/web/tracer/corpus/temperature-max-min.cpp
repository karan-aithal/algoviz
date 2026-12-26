// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  array<int, 7> t = {12, 15, 9, 20, 18, 7, 14};
  int hi = t[0], lo = t[0], hiDay = 0, loDay = 0;
  for (int i = 1; i < 7; i++) {
    if (t[i] > hi) { hi = t[i]; hiDay = i; }
    if (t[i] < lo) { lo = t[i]; loDay = i; }
  }
  cout << hiDay << ' ' << loDay << ' ' << hi - lo;
}

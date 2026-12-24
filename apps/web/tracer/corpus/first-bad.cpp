// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool bad(int v) { return v >= 13; }
int main() {
  int lo = 1, hi = 40;
  while (lo < hi) {
    int m = lo + (hi - lo) / 2;
    if (bad(m)) hi = m;
    else lo = m + 1;
  }
  cout << lo;
}

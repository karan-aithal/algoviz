// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  double x = 10, lo = 0, hi = 10;
  for (int it = 0; it < 30; it++) {
    double mid = (lo + hi) / 2;
    if (mid * mid < x) lo = mid;
    else hi = mid;
  }
  cout << lo;
}

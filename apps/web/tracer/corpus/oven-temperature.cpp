// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  double lo = 0, hi = 10;
  for (int i = 0; i < 30; i++) {
    double x = (lo + hi) / 2;
    if (x * x * x + x > 30) hi = x; else lo = x;
  }
  cout << fixed << setprecision(4) << lo;
}

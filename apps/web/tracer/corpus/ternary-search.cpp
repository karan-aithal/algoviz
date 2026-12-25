// expect: ternary-search
// allow: binary-search
#include <bits/stdc++.h>
using namespace std;
double f(double x) { return (x - 2.5) * (x - 2.5) + 1; }
int main() {
  double lo = 0, hi = 10;
  while (hi - lo > 0.01) {
    double a = lo + (hi - lo) / 3;
    double b = hi - (hi - lo) / 3;
    if (f(a) < f(b)) hi = b;
    else lo = a;
  }
  printf("%.2f", lo);
}

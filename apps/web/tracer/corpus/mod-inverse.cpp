// expect: gcd
#include <bits/stdc++.h>
using namespace std;
long long egcd(long long a, long long b, long long& x, long long& y) {
  if (!b) { x = 1; y = 0; return a; }
  long long x1, y1, g = egcd(b, a % b, x1, y1);
  x = y1;
  y = x1 - a / b * y1;
  return g;
}
int main() {
  long long x, y;
  egcd(17, 43, x, y);
  cout << (x % 43 + 43) % 43;
}

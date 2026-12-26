// expect: gcd
#include <bits/stdc++.h>
using namespace std;
struct Fraction { int top, bottom; };
int common(int a, int b) { while (b) { int r = a % b; a = b; b = r; } return a; }
Fraction plusOf(Fraction a, Fraction b) {
  int t = a.top * b.bottom + b.top * a.bottom, d = a.bottom * b.bottom, g = common(t, d);
  return {t / g, d / g};
}
int main() {
  Fraction s{0, 1};
  for (int k = 2; k <= 6; k++) s = plusOf(s, {1, k * (k + 1)});
  cout << s.top << "/" << s.bottom;
}

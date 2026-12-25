// expect: fast-power
#include <bits/stdc++.h>
using namespace std;
using M = array<array<long long, 2>, 2>;
M mul(const M& a, const M& b) {
  M c{};
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) c[i][j] += a[i][k] * b[k][j];
  return c;
}
int main() {
  M base = {{{1, 1}, {1, 0}}}, res = {{{1, 0}, {0, 1}}};
  int n = 13;
  while (n) {
    if (n & 1) res = mul(res, base);
    base = mul(base, base);
    n >>= 1;
  }
  cout << res[0][1];
}

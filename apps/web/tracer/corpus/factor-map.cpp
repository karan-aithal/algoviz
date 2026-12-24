// expect: prime-factors
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  long long x = 1400;
  map<long long, int> powers;
  for (long long d = 2; d * d <= x; ++d) {
    while (x % d == 0) {
      x = x / d;
      powers[d]++;
    }
  }
  if (x > 1) powers[x]++;
  for (auto [p, e] : powers) cout << p << "^" << e << " ";
}

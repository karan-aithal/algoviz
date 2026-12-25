// expect: sieve
// allow: prime-factors
#include <bits/stdc++.h>
using namespace std;
int main() {
  const int N = 30;
  vector<int> spf(N + 1);
  iota(spf.begin(), spf.end(), 0);
  for (int p = 2; p * p <= N; p++)
    if (spf[p] == p)
      for (int m = p * p; m <= N; m += p)
        if (spf[m] == m) spf[m] = p;
  int x = 28;
  while (x > 1) { cout << spf[x] << " "; x /= spf[x]; }
}

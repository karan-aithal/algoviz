// expect: prime-factors
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 360;
  vector<int> f;
  for (int p = 2; p * p <= n; p++) {
    while (n % p == 0) {
      f.push_back(p);
      n /= p;
    }
  }
  if (n > 1) f.push_back(n);
  for (int x : f) cout << x << " ";
}

// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  unsigned long c[8] = {1};
  for (int n = 1; n < 8; n++)
    for (int k = 0; k < n; k++)
      c[n] += c[k] * c[n - 1 - k];
  for (auto x : c) cout << x << ' ';
}

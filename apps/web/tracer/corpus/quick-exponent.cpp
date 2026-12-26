// expect: fast-power
#include <bits/stdc++.h>
using namespace std;
unsigned long long pw(unsigned long long b, unsigned e, unsigned long long m) {
  unsigned long long r = 1;
  for (; e; e >>= 1, b = b * b % m) if (e & 1) r = r * b % m;
  return r;
}
int main() { cout << pw(7, 45, 1000003); }

// expect: fast-power
#include <bits/stdc++.h>
using namespace std;
long long power(long long b, long long e, long long m) {
  if (e == 0) return 1;
  long long half = power(b, e / 2, m);
  long long full = half * half % m;
  return e % 2 ? full * b % m : full;
}
int main() { cout << power(3, 45, 1000007); }

// expect: sieve
#include <bits/stdc++.h>
using namespace std;
int countPrimes(int n) {
  if (n < 3) return 0;
  vector<bool> composite(n, false);
  int count = 0;
  for (int i = 2; i < n; ++i) {
    if (composite[i]) continue;
    ++count;
    for (long long j = (long long)i * i; j < n; j += i) composite[j] = true;
  }
  return count;
}
int main() { cout << countPrimes(40); }

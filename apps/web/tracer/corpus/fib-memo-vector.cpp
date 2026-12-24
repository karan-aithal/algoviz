// expect: dp
#include <bits/stdc++.h>
using namespace std;
long long f(int n, vector<long long>& c) {
  if (n < 2) return n;
  if (c[n]) return c[n];
  long long v = f(n - 1, c) + f(n - 2, c);
  c[n] = v;
  return v;
}
int main() {
  vector<long long> c(11);
  cout << f(10, c);
}

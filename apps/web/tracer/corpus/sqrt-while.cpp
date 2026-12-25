// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  long long n = 2000, a = 0, b = n + 1;
  while (b - a > 1) {
    long long c = (a + b) / 2;
    (c * c <= n ? a : b) = c;
  }
  cout << a;
}

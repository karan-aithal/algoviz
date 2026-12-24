// expect: fast-power
// allow: 
#include <bits/stdc++.h>
using namespace std;
long long power(long long b, int e) {
  long long r = 1;
  while (e > 0) {
    if (e % 2 == 1) r *= b;
    b *= b;
    e /= 2;
  }
  return r;
}
int main() {
  cout << power(3, 13);
}

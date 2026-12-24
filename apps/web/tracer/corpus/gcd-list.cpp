// expect: gcd
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a = 1071, b = 462;
  while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
  }
  cout << a;
}

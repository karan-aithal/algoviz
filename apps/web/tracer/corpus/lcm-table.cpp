// expect: gcd
#include <bits/stdc++.h>
using namespace std;
int main() {
  int x = 1071, y = 462;
  do {
    int r = x % y;
    x = y;
    y = r;
  } while (y > 0);
  cout << x;
}

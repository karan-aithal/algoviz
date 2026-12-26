// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  const double fare[] = {1.2, 2.4, 3.1, 4.8, 6.0, 7.7, 9.9};
  double cash = 5;
  unsigned l = 0, h = 7;
  while (l != h) {
    unsigned m = l + ((h - l) >> 1);
    if (fare[m] <= cash) l = m + 1;
    else h = m;
  }
  cout << (l ? fare[l - 1] : 0);
}

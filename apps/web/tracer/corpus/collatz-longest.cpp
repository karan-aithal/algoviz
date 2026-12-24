// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int best = 0, at = 0;
  for (int s = 1; s <= 9; s++) {
    long long x = s;
    int len = 1;
    while (x != 1) {
      if (x % 2 == 0) x /= 2;
      else x = 3 * x + 1;
      len++;
    }
    if (len > best) { best = len; at = s; }
  }
  cout << at << " " << best;
}

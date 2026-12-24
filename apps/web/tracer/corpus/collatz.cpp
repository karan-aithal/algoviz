// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 27, steps = 0, high = n;
  while (n != 1 && steps < 60) {
    n = n % 2 ? 3 * n + 1 : n / 2;
    high = max(high, n);
    steps++;
  }
  cout << high;
}

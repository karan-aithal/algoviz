// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  long n = 27;
  int steps = 0;
  long top = n;
  while (n != 1 && steps < 40) {
    n = n % 2 ? 3 * n + 1 : n / 2;
    top = max(top, n);
    steps++;
  }
  cout << steps << ' ' << top;
}

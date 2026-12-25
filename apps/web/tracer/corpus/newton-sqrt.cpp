// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double n = 50, x = n;
  while (fabs(x * x - n) > 1e-6) x = (x + n / x) / 2;
  cout << x;
}

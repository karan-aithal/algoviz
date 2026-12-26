// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int h = 3, m = 30;
  double a = 30 * h + 0.5 * m, b = 6 * m;
  double d = fabs(a - b);
  cout << min(d, 360 - d);
}

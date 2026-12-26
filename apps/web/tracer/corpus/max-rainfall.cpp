// expect: 
// allow: running-best
#include <bits/stdc++.h>
using namespace std;
int main() {
  int r[2][4] = {{4, 9, 2, 7}, {1, 8, 6, 3}};
  for (int city = 0; city < 2; city++) {
    int total = 0, high = r[city][0];
    for (int m = 0; m < 4; m++) { total += r[city][m]; if (r[city][m] > high) high = r[city][m]; }
    cout << total / 4.0 << " " << high << "\n";
  }
}

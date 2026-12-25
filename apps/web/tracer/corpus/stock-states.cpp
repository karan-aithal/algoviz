// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int p[] = {1, 2, 3, 0, 2};
  int hold = -p[0], sold = 0, rest = 0;
  for (int i = 1; i < 5; i++) {
    int h = max(hold, rest - p[i]);
    int s = hold + p[i];
    int r = max(rest, sold);
    hold = h, sold = s, rest = r;
  }
  cout << max(sold, rest);
}

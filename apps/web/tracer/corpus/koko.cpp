// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> piles = {3, 6, 7, 11};
  int h = 8, l = 1, r = 11, ans = r;
  while (l <= r) {
    int k = (l + r) / 2;
    int hours = 0;
    for (int p : piles) hours += (p + k - 1) / k;
    if (hours <= h) {
      ans = k;
      r = k - 1;
    } else {
      l = k + 1;
    }
  }
  cout << ans;
}

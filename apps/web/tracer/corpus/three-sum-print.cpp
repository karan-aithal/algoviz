// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {-4, -1, -1, 0, 1, 2};
  for (int i = 0; i < 4; i++) {
    if (i && a[i] == a[i - 1]) continue;
    int l = i + 1, r = 5;
    while (l < r) {
      int s = a[i] + a[l] + a[r];
      if (s < 0) l++;
      else if (s > 0) r--;
      else { cout << a[i] << a[l] << a[r] << ' '; l++; r--; }
    }
  }
}

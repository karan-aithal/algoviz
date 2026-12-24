// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {2, 3, -2, 4, -1};
  int n = a.size();
  vector<int> hi(n), lo(n);
  hi[0] = lo[0] = a[0];
  int ans = a[0];
  for (int i = 1; i < n; i++) {
    hi[i] = max({a[i], hi[i - 1] * a[i], lo[i - 1] * a[i]});
    lo[i] = min({a[i], hi[i - 1] * a[i], lo[i - 1] * a[i]});
    ans = max(ans, hi[i]);
  }
  cout << ans;
}

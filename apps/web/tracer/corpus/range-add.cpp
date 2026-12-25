// expect: difference-array
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 6;
  vector<int> d(n + 1);
  auto add = [&](int l, int r, int v) { d[l] += v; d[r + 1] -= v; };
  add(1, 3, 2);
  add(2, 4, 3);
  add(0, 2, -2);
  int run = 0;
  for (int i = 0; i < n; i++) cout << (run += d[i]) << ' ';
}

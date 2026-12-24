// expect: difference-array
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 6;
  vector<vector<int>> bookings = {{1, 2, 10}, {2, 3, 20}, {2, 5, 25}};
  vector<int> diff(n + 2, 0);
  for (auto& b : bookings) {
    diff[b[0]] += b[2];
    diff[b[1] + 1] -= b[2];
  }
  int run = 0;
  for (int i = 1; i <= n; i++) {
    run += diff[i];
    cout << run << " ";
  }
}

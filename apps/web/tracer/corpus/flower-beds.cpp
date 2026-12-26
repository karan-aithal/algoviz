// expect: difference-array
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  int day[11] = {};
  vector<array<int, 3>> jobs = {{1, 3, 2}, {2, 6, 1}, {5, 9, 4}};
  for (auto& [from, to, crew] : jobs) { day[from] += crew; day[to + 1] -= crew; }
  int now = 0, peak = 0;
  for (int d = 0; d < 11; d++) { now += day[d]; peak = max(peak, now); }
  cout << peak;
}

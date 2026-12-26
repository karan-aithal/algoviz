// expect: sweep-line
// allow: difference-array,intervals,hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, int> at;
  vector<array<int, 3>> trips = {{2, 1, 5}, {3, 3, 7}, {4, 6, 9}};
  for (auto& [people, from, to] : trips) { at[from] += people; at[to] -= people; }
  int now = 0, peak = 0;
  for (auto& [t, d] : at) { now += d; peak = max(peak, now); }
  cout << peak;
}

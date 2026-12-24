// expect: difference-array
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<array<int,3>> trips = {{2, 1, 5}, {3, 3, 7}, {1, 6, 9}};
  int change[11] = {};
  for (auto& [who, from, to] : trips) {
    change[from] += who;
    change[to] -= who;
  }
  int inside = 0, peak = 0;
  for (int c : change) {
    inside += c;
    peak = max(peak, inside);
  }
  cout << (peak <= 4);
}

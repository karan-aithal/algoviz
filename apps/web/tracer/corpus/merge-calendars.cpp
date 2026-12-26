// expect: two-pointers
// allow: intervals
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> a = {{0, 2}, {5, 10}, {13, 23}}, b = {{1, 5}, {8, 12}, {15, 24}}, both;
  size_t i = 0, j = 0;
  while (i < a.size() && j < b.size()) {
    int lo = max(a[i].first, b[j].first), hi = min(a[i].second, b[j].second);
    if (lo <= hi) both.emplace_back(lo, hi);
    a[i].second < b[j].second ? i++ : j++;
  }
  for (auto& p : both) cout << p.first << "-" << p.second << " ";
}

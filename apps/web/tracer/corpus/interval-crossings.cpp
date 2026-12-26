// expect: two-pointers
// allow: intervals
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> a = {{0, 2}, {5, 10}, {13, 23}, {24, 25}}, b = {{1, 5}, {8, 12}, {15, 24}, {25, 26}};
  size_t i = 0, j = 0;
  while (i < a.size() && j < b.size()) {
    int lo = max(a[i].first, b[j].first), hi = min(a[i].second, b[j].second);
    if (lo <= hi) cout << lo << "-" << hi << " ";
    if (a[i].second < b[j].second) i++;
    else j++;
  }
}

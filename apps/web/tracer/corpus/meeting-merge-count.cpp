// expect: intervals
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> busy = {{9, 10}, {13, 15}, {9, 12}, {14, 16}, {17, 18}};
  sort(busy.begin(), busy.end());
  vector<vector<int>> day{busy[0]};
  for (size_t i = 1; i < busy.size(); i++) {
    auto& last = day.back();
    if (busy[i][0] <= last[1]) last[1] = max(last[1], busy[i][1]);
    else day.push_back(busy[i]);
  }
  for (auto& d : day) cout << d[0] << "-" << d[1] << " ";
}

// expect: intervals
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> v = {{6, 9}, {1, 3}, {2, 5}, {15, 18}, {17, 20}};
  sort(v.begin(), v.end());
  vector<pair<int, int>> out;
  for (auto& [s, e] : v) {
    if (!out.empty() && s <= out.back().second) out.back().second = max(out.back().second, e);
    else out.push_back({s, e});
  }
  for (auto& p : out) cout << p.first << "-" << p.second << " ";
}

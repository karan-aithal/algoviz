// expect: dp
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int m, n;
vector<vector<int>> a = {{2, 1, 3}, {6, 5, 4}, {7, 8, 9}};
map<pair<int, int>, int> known;
int fall(int r, int c) {
  if (c < 0 || c >= n) return 1e6;
  if (r == m - 1) return a[r][c];
  auto key = make_pair(r, c);
  if (auto it = known.find(key); it != known.end()) return it->second;
  int best = min({fall(r + 1, c - 1), fall(r + 1, c), fall(r + 1, c + 1)}) + a[r][c];
  known[key] = best;
  return best;
}
int main() {
  m = a.size(); n = a[0].size();
  int ans = 1e6;
  for (int c = 0; c < n; c++) ans = min(ans, fall(0, c));
  cout << ans;
}

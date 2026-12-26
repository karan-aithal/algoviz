// expect: topological-sort
// allow: bfs,dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 6;
  vector<vector<int>> after = {{2}, {2, 3}, {4}, {4, 5}, {}, {}};
  vector<int> weeks = {3, 2, 4, 1, 2, 6}, waits(n), ready(n);
  for (auto& v : after) for (int x : v) waits[x]++;
  vector<int> line;
  for (int i = 0; i < n; i++) if (waits[i] == 0) line.push_back(i);
  for (size_t k = 0; k < line.size(); k++) {
    int t = line[k];
    for (int x : after[t]) {
      ready[x] = max(ready[x], ready[t] + weeks[t]);
      if (--waits[x] == 0) line.push_back(x);
    }
  }
  int end = 0;
  for (int i = 0; i < n; i++) end = max(end, ready[i] + weeks[i]);
  cout << end;
}

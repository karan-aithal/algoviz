// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 6;
  vector<pair<int, int>> before = {{0, 2}, {1, 2}, {2, 3}, {2, 4}, {4, 5}};
  vector<vector<int>> then(n);
  vector<int> waits(n);
  for (auto [a, b] : before) { then[a].push_back(b); waits[b]++; }
  vector<int> now;
  for (int i = 0; i < n; i++) if (!waits[i]) now.push_back(i);
  int terms = 0;
  while (!now.empty()) {
    vector<int> later;
    for (int c : now) for (int d : then[c]) if (--waits[d] == 0) later.push_back(d);
    now = later;
    terms++;
  }
  cout << terms;
}

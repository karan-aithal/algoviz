// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, vector<int>> next = {{1, {2, 7}}, {2, {3}}, {7, {6}}, {3, {6}}, {6, {9}}, {9, {}}};
  queue<pair<int, int>> q;
  set<int> seen;
  q.push({1, 0});
  seen.insert(1);
  while (!q.empty()) {
    auto [stop, hops] = q.front();
    q.pop();
    if (stop == 9) { cout << hops; break; }
    for (int n : next[stop])
      if (!seen.count(n)) { seen.insert(n); q.push({n, hops + 1}); }
  }
}

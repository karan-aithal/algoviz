// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 5;
  vector<vector<int>> after(n);
  vector<int> wait(n);
  for (auto [a, b] : initializer_list<pair<int, int>>{{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}}) { after[a].push_back(b); ++wait[b]; }
  stack<int> free;
  for (int i = 0; i < n; i++) if (!wait[i]) free.push(i);
  vector<int> order;
  while (!free.empty()) {
    int job = free.top(); free.pop();
    order.push_back(job);
    for (int b : after[job]) if (!--wait[b]) free.push(b);
  }
  for (int o : order) cout << o << " ";
}

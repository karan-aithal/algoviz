// expect: topological-sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> needs = {{}, {0}, {0}, {1, 2}, {3}};
  vector<int> state(5), order;
  bool ok = true;
  function<void(int)> visit = [&](int c) {
    if (state[c] == 1) ok = false;
    if (state[c]) return;
    state[c] = 1;
    for (int p : needs[c]) visit(p);
    state[c] = 2;
    order.push_back(c);
  };
  for (int c = 4; c >= 0; c--) visit(c);
  if (ok) for (int c : order) cout << c << ' ';
}

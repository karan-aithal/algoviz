// expect: topological-sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void dfs(int u, vector<vector<int>>& next, vector<bool>& done, stack<int>& out) {
  done[u] = true;
  for (int v : next[u]) {
    if (!done[v]) dfs(v, next, done, out);
  }
  out.push(u);
}
int main() {
  vector<vector<int>> next = {{1, 2}, {3}, {3}, {4}, {}};
  vector<bool> done(5, false);
  stack<int> out;
  for (int i = 0; i < 5; i++) {
    if (!done[i]) dfs(i, next, done, out);
  }
  while (!out.empty()) {
    cout << out.top() << " ";
    out.pop();
  }
}

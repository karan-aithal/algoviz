// expect: low-link
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{1}, {2}, {0, 3}, {4}, {5}, {3}};
  int n = 6, clock = 0, groups = 0;
  vector<int> num(n, -1), low(n), st;
  vector<bool> on(n);
  function<void(int)> visit = [&](int u) {
    num[u] = low[u] = clock++;
    st.push_back(u);
    on[u] = true;
    for (int v : g[u]) {
      if (num[v] < 0) { visit(v); low[u] = min(low[u], low[v]); }
      else if (on[v]) low[u] = min(low[u], num[v]);
    }
    if (low[u] == num[u]) {
      groups++;
      while (true) { int v = st.back(); st.pop_back(); on[v] = false; if (v == u) break; }
    }
  };
  for (int i = 0; i < n; i++) if (num[i] < 0) visit(i);
  cout << groups;
}

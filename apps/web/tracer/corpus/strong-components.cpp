// expect: low-link
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> g = {{1}, {2}, {0, 3}, {4}, {5}, {3}};
int num[6], low[6], timer_ = 0;
bool on[6];
vector<int> st;
void go(int u) {
  num[u] = low[u] = ++timer_;
  st.push_back(u);
  on[u] = true;
  for (int v : g[u]) {
    if (!num[v]) {
      go(v);
      low[u] = min(low[u], low[v]);
    } else if (on[v]) {
      low[u] = min(low[u], num[v]);
    }
  }
  if (low[u] == num[u]) {
    while (true) {
      int v = st.back();
      st.pop_back();
      on[v] = false;
      cout << v << " ";
      if (v == u) break;
    }
    cout << "| ";
  }
}
int main() {
  for (int i = 0; i < 6; i++)
    if (!num[i]) go(i);
}

// expect: topological-sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 6;
  vector<vector<int>> g(n);
  vector<int> deg(n, 0);
  int e[][2] = {{5, 2}, {5, 0}, {4, 0}, {4, 1}, {2, 3}, {3, 1}};
  for (auto& x : e) { g[x[0]].push_back(x[1]); deg[x[1]]++; }
  priority_queue<int, vector<int>, greater<int>> ready;
  for (int i = 0; i < n; i++) if (deg[i] == 0) ready.push(i);
  while (!ready.empty()) {
    int u = ready.top();
    ready.pop();
    cout << u << " ";
    for (int v : g[u]) {
      deg[v]--;
      if (deg[v] == 0) ready.push(v);
    }
  }
}

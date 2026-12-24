// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{1, 3}, {0, 2}, {1, 3}, {0, 2}};
  vector<int> color(4, -1);
  bool ok = true;
  queue<int> q;
  q.push(0);
  color[0] = 0;
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    for (int v : g[u]) {
      if (color[v] == -1) {
        color[v] = 1 - color[u];
        q.push(v);
      } else if (color[v] == color[u]) {
        ok = false;
      }
    }
  }
  cout << ok;
}

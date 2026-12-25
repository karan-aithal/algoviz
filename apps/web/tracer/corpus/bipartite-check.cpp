// expect: bfs
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{1, 3}, {0, 2}, {1, 3}, {0, 2}};
  vector<int> side(4, -1);
  bool ok = true;
  for (int s = 0; s < 4; s++) {
    if (side[s] != -1) continue;
    side[s] = 0;
    queue<int> q;
    q.push(s);
    while (!q.empty()) {
      int u = q.front();
      q.pop();
      for (int v : g[u]) {
        if (side[v] == -1) { side[v] = 1 - side[u]; q.push(v); }
        else if (side[v] == side[u]) ok = false;
      }
    }
  }
  cout << boolalpha << ok;
}

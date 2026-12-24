// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> g[6];
  int e[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};
  for (auto& x : e) {
    g[x[0]].push_back(x[1]);
    g[x[1]].push_back(x[0]);
  }
  vector<int> d(6, -1);
  d[0] = 0;
  queue<int> q;
  q.push(0);
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    for (int v : g[u]) {
      if (d[v] < 0) {
        d[v] = d[u] + 1;
        q.push(v);
      }
    }
  }
  cout << d[5];
}

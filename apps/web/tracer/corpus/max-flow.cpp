// expect: max-flow
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int cap[6][6] = {{0, 16, 13, 0, 0, 0}, {0, 0, 10, 12, 0, 0}, {0, 4, 0, 0, 14, 0}, {0, 0, 9, 0, 0, 20}, {0, 0, 0, 7, 0, 4}, {0, 0, 0, 0, 0, 0}};
int main() {
  int flow = 0;
  while (true) {
    vector<int> par(6, -1);
    queue<int> q;
    q.push(0);
    par[0] = 0;
    while (!q.empty()) {
      int u = q.front();
      q.pop();
      for (int v = 0; v < 6; v++) {
        if (par[v] == -1 && cap[u][v] > 0) {
          par[v] = u;
          q.push(v);
        }
      }
    }
    if (par[5] == -1) break;
    int add = INT_MAX;
    for (int v = 5; v; v = par[v]) add = min(add, cap[par[v]][v]);
    for (int v = 5; v; v = par[v]) {
      cap[par[v]][v] -= add;
      cap[v][par[v]] += add;
    }
    flow += add;
  }
  cout << flow;
}

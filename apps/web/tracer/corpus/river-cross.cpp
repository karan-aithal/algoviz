// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
const int INF = 1e9;
int main() {
  int n = 5;
  vector<vector<int>> w(n, vector<int>(n, INF));
  auto link = [&](int a, int b, int c) { w[a][b] = w[b][a] = c; };
  link(0, 1, 9); link(0, 2, 2); link(2, 1, 4); link(1, 3, 1); link(2, 3, 8); link(3, 4, 3);
  vector<int> d(w[0]);
  d[0] = 0;
  vector<bool> fixed(n);
  fixed[0] = true;
  for (int k = 1; k < n; k++) {
    int u = -1;
    for (int i = 0; i < n; i++) if (!fixed[i] && (u < 0 || d[i] < d[u])) u = i;
    fixed[u] = true;
    for (int v = 0; v < n; v++) if (w[u][v] < INF && d[u] + w[u][v] < d[v]) d[v] = d[u] + w[u][v];
  }
  for (int x : d) cout << x << ' ';
}

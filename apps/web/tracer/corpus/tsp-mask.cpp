// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int d[4][4] = {{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}};
  const int INF = 1e9;
  vector<vector<int>> best(16, vector<int>(4, INF));
  best[1][0] = 0;
  for (int mask = 1; mask < 16; mask++) {
    for (int u = 0; u < 4; u++) {
      if (best[mask][u] == INF) continue;
      for (int v = 0; v < 4; v++) {
        if (mask >> v & 1) continue;
        int m2 = mask | (1 << v);
        best[m2][v] = min(best[m2][v], best[mask][u] + d[u][v]);
      }
    }
  }
  int ans = INF;
  for (int u = 1; u < 4; u++) ans = min(ans, best[15][u] + d[u][0]);
  cout << ans;
}

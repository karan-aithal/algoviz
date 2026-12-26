// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  const int n = 7;
  bool link[n][n] = {};
  for (auto [a, b] : vector<pair<int, int>>{{0, 1}, {1, 2}, {2, 3}, {0, 4}, {4, 5}, {5, 3}, {3, 6}}) link[a][b] = link[b][a] = true;
  int stops[n];
  memset(stops, -1, sizeof stops);
  int q[n], head = 0, tail = 0;
  q[tail++] = 0;
  stops[0] = 0;
  while (head < tail) {
    int s = q[head++];
    for (int t = 0; t < n; t++) if (link[s][t] && stops[t] < 0) { stops[t] = stops[s] + 1; q[tail++] = t; }
  }
  cout << stops[6];
}

// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> p = {{0, 0}, {2, 2}, {3, 10}, {5, 2}, {7, 0}};
  int n = p.size(), sum = 0;
  vector<int> near(n, INT_MAX);
  vector<char> used(n, 0);
  near[0] = 0;
  for (int k = 0; k < n; k++) {
    int u = -1;
    for (int i = 0; i < n; i++)
      if (!used[i] && (u < 0 || near[i] < near[u])) u = i;
    used[u] = 1;
    sum += near[u];
    for (int v = 0; v < n; v++) {
      int d = abs(p[u].first - p[v].first) + abs(p[u].second - p[v].second);
      if (!used[v]) near[v] = min(near[v], d);
    }
  }
  cout << sum;
}

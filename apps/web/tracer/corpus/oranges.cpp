// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{2, 1, 1}, {1, 1, 0}, {0, 1, 1}};
  queue<pair<int, int>> q;
  int fresh = 0, minutes = 0;
  for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
      if (g[r][c] == 2) q.push({r, c});
      if (g[r][c] == 1) fresh++;
    }
  }
  int d[5] = {0, 1, 0, -1, 0};
  while (!q.empty() && fresh > 0) {
    int k = q.size();
    while (k--) {
      pair<int, int> p = q.front();
      q.pop();
      for (int i = 0; i < 4; i++) {
        int r = p.first + d[i], c = p.second + d[i + 1];
        if (r < 0 || c < 0 || r > 2 || c > 2 || g[r][c] != 1) continue;
        g[r][c] = 2;
        fresh--;
        q.push({r, c});
      }
    }
    minutes++;
  }
  cout << minutes;
}

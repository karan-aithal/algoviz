// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> g = {{1, 1, 0}, {0, 1, 0}, {1, 0, 1}};
  int count = 0;
  for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
      if (!g[r][c]) continue;
      count++;
      vector<pair<int, int>> todo = {{r, c}};
      g[r][c] = 0;
      while (!todo.empty()) {
        auto [y, x] = todo.back();
        todo.pop_back();
        int d[] = {0, 1, 0, -1, 0};
        for (int k = 0; k < 4; k++) {
          int ny = y + d[k], nx = x + d[k + 1];
          if (ny >= 0 && nx >= 0 && ny < 3 && nx < 3 && g[ny][nx]) {
            g[ny][nx] = 0;
            todo.push_back({ny, nx});
          }
        }
      }
    }
  }
  cout << count;
}

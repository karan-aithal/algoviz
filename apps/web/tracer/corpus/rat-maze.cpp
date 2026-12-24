// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int maze[4][4] = {{1, 0, 0, 0}, {1, 1, 0, 1}, {0, 1, 0, 0}, {1, 1, 1, 1}};
int path[4][4];
bool walk(int x, int y) {
  if (x == 3 && y == 3) { path[x][y] = 1; return true; }
  if (x < 0 || y < 0 || x > 3 || y > 3 || !maze[x][y] || path[x][y]) return false;
  path[x][y] = 1;
  if (walk(x + 1, y)) return true;
  if (walk(x, y + 1)) return true;
  if (walk(x - 1, y)) return true;
  if (walk(x, y - 1)) return true;
  path[x][y] = 0;
  return false;
}
int main() {
  walk(0, 0);
  for (auto& r : path) { for (int x : r) cout << x; cout << "\n"; }
}

// expect: spiral
// allow: 
#include <bits/stdc++.h>
using namespace std;
void walk(vector<vector<int>>& g) {
  int R = g.size(), C = g[0].size();
  vector<vector<bool>> seen(R, vector<bool>(C, false));
  int x = 0, y = 0, dx = 0, dy = 1;
  cout << "Spiral: ";
  for (int step = 0; step < R * C; step++) {
    cout << g[x][y] << (step + 1 < R * C ? ", " : "\n");
    seen[x][y] = true;
    int nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= R || ny >= C || seen[nx][ny]) {
      int t = dx;
      dx = dy;
      dy = -t;
    }
    x += dx;
    y += dy;
  }
}
int main() {
  vector<vector<int>> g = {{3, 8, 1}, {7, 2, 9}, {4, 6, 5}};
  walk(g);
}

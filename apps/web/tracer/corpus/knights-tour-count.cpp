// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int board[4][3];
int best = 0;
const int dx[8] = {1, 2, 2, 1, -1, -2, -2, -1}, dy[8] = {2, 1, -1, -2, -2, -1, 1, 2};
void tour(int x, int y, int step) {
  board[x][y] = step;
  best = max(best, step);
  for (int k = 0; k < 8 && best < 12; k++) {
    int nx = x + dx[k], ny = y + dy[k];
    if (nx >= 0 && nx < 4 && ny >= 0 && ny < 3 && board[nx][ny] == 0) tour(nx, ny, step + 1);
  }
  board[x][y] = 0;
}
int main() {
  tour(0, 0, 1);
  cout << best;
}

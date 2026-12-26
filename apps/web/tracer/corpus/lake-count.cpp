// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int H, W;
vector<vector<char>> land;
int sink(int y, int x) {
  if (y < 0 || x < 0 || y == H || x == W || land[y][x] != 'W') return 0;
  land[y][x] = '.';
  int size = 1;
  for (int dy = -1; dy <= 1; dy++)
    for (int dx = -1; dx <= 1; dx++) size += sink(y + dy, x + dx);
  return size;
}
int main() {
  land = {{'W', '.', '.', 'W'}, {'.', 'W', '.', '.'}, {'.', '.', '.', 'W'}};
  H = 3; W = 4;
  int lakes = 0;
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) if (sink(y, x)) lakes++;
  cout << lakes;
}

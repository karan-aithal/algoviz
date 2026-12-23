// expect: dfs
#include <bits/stdc++.h>
using namespace std;
void sink(vector<vector<int>>& grid, int r, int col) {
  if (r < 0 || col < 0 || r >= grid.size() || col >= grid[0].size() || grid[r][col] != 1) return;
  grid[r][col] = 0;
  sink(grid, r + 1, col);
  sink(grid, r - 1, col);
  sink(grid, r, col + 1);
  sink(grid, r, col - 1);
}
int main() {
  vector<vector<int>> grid = {{1,1,0,0,0},{1,1,0,0,0},{0,0,1,0,0},{0,0,0,1,1}};
  int islands = 0;
  for (int r = 0; r < grid.size(); r++)
    for (int col = 0; col < grid[0].size(); col++)
      if (grid[r][col] == 1) { islands++; sink(grid, r, col); }
  cout << islands;
}

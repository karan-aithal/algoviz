// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int area(vector<vector<int>>& grid, int r, int col) {
  if (r < 0 || col < 0 || r >= grid.size() || col >= grid[0].size() || grid[r][col] != 1) return 0;
  grid[r][col] = 0;
  return 1 + area(grid, r + 1, col) + area(grid, r - 1, col) + area(grid, r, col + 1) + area(grid, r, col - 1);
}
int main() {
  vector<vector<int>> grid = {{1,1,0,0},{1,1,0,1},{0,0,0,1},{1,0,0,0}};
  int best = 0;
  for (int r = 0; r < grid.size(); r++)
    for (int col = 0; col < grid[0].size(); col++)
      best = max(best, area(grid, r, col));
  cout << best;
}

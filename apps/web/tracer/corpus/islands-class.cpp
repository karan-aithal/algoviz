// expect: dfs
#include <bits/stdc++.h>
using namespace std;
class Solution {
  int rows, cols;
  void sink(vector<vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c);
    sink(g, r, c + 1); sink(g, r, c - 1);
  }
public:
  int numIslands(vector<vector<char>>& grid) {
    rows = grid.size(); cols = grid[0].size();
    int count = 0;
    for (int r = 0; r < rows; r++)
      for (int c = 0; c < cols; c++)
        if (grid[r][c] == '1') { count++; sink(grid, r, c); }
    return count;
  }
};
int main() {
  vector<vector<char>> g = {{'1','1','0','0'},{'0','1','0','1'},{'1','0','0','1'}};
  cout << Solution().numIslands(g);
}

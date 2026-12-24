// expect: spiral
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> grid = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
  vector<int> out;
  int top = 0, bottom = 2, left = 0, right = 3;
  while (top <= bottom && left <= right) {
    for (int c = left; c <= right; c++) out.push_back(grid[top][c]);
    top++;
    for (int r = top; r <= bottom; r++) out.push_back(grid[r][right]);
    right--;
    if (top <= bottom) { for (int c = right; c >= left; c--) out.push_back(grid[bottom][c]); bottom--; }
    if (left <= right) { for (int r = bottom; r >= top; r--) out.push_back(grid[r][left]); left++; }
  }
  for (int x : out) cout << x << " ";
}

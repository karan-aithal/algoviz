// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
  for (int r = 0; r < 3; r++) for (int c = r + 1; c < 3; c++) swap(m[r][c], m[c][r]);
  for (auto& row : m) reverse(row.begin(), row.end());
  for (auto& row : m) for (int x : row) cout << x << ' ';
}

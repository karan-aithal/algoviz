// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> m = {{1, 2, 0}, {4, 5, 6}, {7, 8, 9}};
  vector<bool> row(3), col(3);
  for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) if (!m[r][c]) row[r] = col[c] = true;
  for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) if (row[r] || col[c]) m[r][c] = 0;
  for (auto& r : m) { for (int x : r) cout << x << " "; cout << "\n"; }
}

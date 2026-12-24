// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> img = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 1, 2, 3}};
  auto s = img;
  for (int r = 0; r < 3; r++)
    for (int c = 1; c < 4; c++)
      s[r][c] += s[r][c - 1];
  for (int r = 1; r < 3; r++)
    for (int c = 0; c < 4; c++)
      s[r][c] += s[r - 1][c];
  cout << s[2][3];
}

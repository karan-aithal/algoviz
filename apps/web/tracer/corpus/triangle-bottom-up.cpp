// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> t = {{2}, {3, 4}, {6, 5, 7}, {4, 1, 8, 3}};
  auto best = t.back();
  for (int r = 2; r >= 0; r--)
    for (int c = 0; c <= r; c++)
      best[c] = t[r][c] + min(best[c], best[c + 1]);
  cout << best[0];
}

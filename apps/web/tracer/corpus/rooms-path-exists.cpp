// expect: dfs
#include <bits/stdc++.h>
using namespace std;
bool reach(const vector<vector<int>>& door, int at, int want, vector<bool>& been) {
  if (at == want) return true;
  been[at] = true;
  for (int n : door[at])
    if (!been[n] && reach(door, n, want, been)) return true;
  return false;
}
int main() {
  vector<vector<int>> door = {{1, 2}, {3}, {4}, {}, {5}, {}};
  vector<bool> been(6);
  cout << reach(door, 0, 5, been);
}

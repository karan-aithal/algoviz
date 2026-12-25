// expect: bipartite-matching
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> likes = {{0, 1}, {0}, {1, 2}, {2, 3}};
vector<int> owner(4, -1);
vector<bool> tried;
bool give(int person) {
  for (int job : likes[person]) {
    if (tried[job]) continue;
    tried[job] = true;
    if (owner[job] == -1 || give(owner[job])) {
      owner[job] = person;
      return true;
    }
  }
  return false;
}
int main() {
  int pairs = 0;
  for (int p = 0; p < 4; p++) {
    tried.assign(4, false);
    if (give(p)) pairs++;
  }
  cout << pairs;
}

// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> tunnel = {{1, 2}, {0, 3}, {0}, {1, 4}, {3}, {6}, {5}};
  bitset<8> seen;
  int caves = 0;
  for (int s = 0; s < 7; s++) {
    if (seen[s]) continue;
    caves++;
    vector<int> todo = {s};
    while (!todo.empty()) {
      int c = todo.back(); todo.pop_back();
      if (seen[c]) continue;
      seen[c] = 1;
      for (int t : tunnel[c]) todo.push_back(t);
    }
  }
  cout << caves;
}

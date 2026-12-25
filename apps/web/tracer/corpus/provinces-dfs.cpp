// expect: dfs
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> near = {{1, 1, 0, 0}, {1, 1, 0, 0}, {0, 0, 1, 1}, {0, 0, 1, 1}};
void visit(int i, vector<bool>& seen) {
  seen[i] = true;
  for (int j = 0; j < near.size(); j++)
    if (near[i][j] && !seen[j]) visit(j, seen);
}
int main() {
  vector<bool> seen(4);
  int n = 0;
  for (int i = 0; i < 4; i++) if (!seen[i]) { visit(i, seen); n++; }
  cout << n;
}

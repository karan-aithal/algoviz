// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int g[5][5] = {{0,1,0,1,0},{1,0,1,1,1},{0,1,0,0,1},{1,1,0,0,1},{0,1,1,1,0}};
int route[5];
bool on[5];
bool extend(int at) {
  if (at == 5) return true;
  for (int v = 0; v < 5; v++) {
    if (on[v] || !g[route[at - 1]][v]) continue;
    on[v] = true;
    route[at] = v;
    if (extend(at + 1)) return true;
    on[v] = false;
  }
  return false;
}
int main() {
  route[0] = 0; on[0] = true;
  cout << extend(1);
  for (int v : route) cout << " " << v;
}

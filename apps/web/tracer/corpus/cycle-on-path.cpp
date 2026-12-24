// expect: dfs
#include <bits/stdc++.h>
using namespace std;
vector<int> adj[5];
bool seen[5], onPath[5];
bool cyc(int u) {
  seen[u] = onPath[u] = true;
  for (int v : adj[u]) {
    if (onPath[v]) return true;
    if (!seen[v] && cyc(v)) return true;
  }
  onPath[u] = false;
  return false;
}
int main() {
  adj[0] = {1, 2};
  adj[1] = {3};
  adj[2] = {3, 4};
  adj[4] = {3};
  bool any = false;
  for (int i = 0; i < 5; i++) if (!seen[i]) any |= cyc(i);
  cout << any;
}

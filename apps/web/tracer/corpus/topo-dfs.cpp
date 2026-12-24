// expect: topological-sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<int> adj[6];
bool seen[6];
vector<int> order;
void visit(int u) {
  seen[u] = true;
  for (int v : adj[u])
    if (!seen[v]) visit(v);
  order.push_back(u);
}
int main() {
  adj[5] = {2, 0};
  adj[4] = {0, 1};
  adj[2] = {3};
  adj[3] = {1};
  for (int i = 0; i < 6; i++)
    if (!seen[i]) visit(i);
  reverse(order.begin(), order.end());
  for (int x : order) cout << x << " ";
}

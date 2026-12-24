// expect: bfs
#include <bits/stdc++.h>
using namespace std;
vector<int> path(vector<vector<int>>& g, int s, int t) {
  vector<int> parent(g.size(), -1);
  queue<int> q;
  q.push(s);
  parent[s] = s;
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    for (int v : g[u]) {
      if (parent[v] == -1) {
        parent[v] = u;
        q.push(v);
      }
    }
  }
  vector<int> p;
  for (int x = t; x != s; x = parent[x]) p.push_back(x);
  p.push_back(s);
  reverse(p.begin(), p.end());
  return p;
}
int main() {
  vector<vector<int>> g = {{1, 3}, {0, 2}, {1, 5}, {0, 4}, {3, 5}, {2, 4}};
  for (int x : path(g, 0, 5)) cout << x << " ";
}

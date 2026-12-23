// expect: union-find
#include <bits/stdc++.h>
using namespace std;
int root(vector<int>& parent, int x) {
  while (parent[x] != x) x = parent[x];
  return x;
}
int main() {
  vector<int> parent = {0, 1, 2, 3, 4};
  vector<vector<int>> edges = {{0,1},{2,3},{1,3}};
  for (auto& e : edges) {
    int a = root(parent, e[0]), b = root(parent, e[1]);
    if (a != b) parent[b] = a;
  }
}

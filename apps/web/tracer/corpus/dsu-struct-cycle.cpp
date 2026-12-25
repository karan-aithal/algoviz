// expect: union-find
#include <bits/stdc++.h>
using namespace std;
struct DisjointSet {
  vector<int> parent, size;
  DisjointSet(int n) : parent(n), size(n, 1) { iota(parent.begin(), parent.end(), 0); }
  int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
  bool unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return false;
    if (size[a] < size[b]) swap(a, b);
    parent[b] = a;
    size[a] += size[b];
    return true;
  }
};
int main() {
  DisjointSet ds(5);
  vector<pair<int, int>> edges = {{0, 1}, {1, 2}, {3, 4}, {2, 0}};
  for (auto [u, v] : edges)
    if (!ds.unite(u, v)) cout << "extra edge " << u << "-" << v;
}

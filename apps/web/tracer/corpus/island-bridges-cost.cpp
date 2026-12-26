// expect: kruskal,union-find
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int parent[6];
int root(int v) { while (parent[v] != v) v = parent[v]; return v; }
int main() {
  iota(parent, parent + 6, 0);
  multimap<int, pair<int, int>> bridges = {{5, {0, 1}}, {1, {1, 2}}, {4, {0, 2}}, {3, {3, 4}}, {2, {4, 5}}, {9, {2, 3}}, {8, {1, 5}}};
  int paid = 0;
  for (auto& [price, ends] : bridges) {
    int a = root(ends.first), b = root(ends.second);
    if (a != b) { parent[a] = b; paid += price; }
  }
  cout << paid;
}

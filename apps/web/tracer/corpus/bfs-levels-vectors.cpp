// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, vector<int>> g = {{1, {2, 3}}, {2, {1, 4}}, {3, {1, 4, 5}}, {4, {2, 3, 6}}, {5, {3}}, {6, {4}}};
  set<int> seen = {1};
  vector<int> layer = {1};
  int depth = 0;
  while (!layer.empty()) {
    vector<int> next;
    for (int u : layer) {
      for (int v : g[u]) {
        if (seen.insert(v).second) next.push_back(v);
      }
    }
    layer = next;
    if (!layer.empty()) depth++;
  }
  cout << depth;
}

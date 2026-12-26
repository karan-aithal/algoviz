// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Graph {
  vector<vector<int>> out;
  vector<int> state;
  bool safe(int u) {
    if (state[u]) return state[u] == 2;
    state[u] = 1;
    for (int v : out[u]) if (!safe(v)) return false;
    state[u] = 2;
    return true;
  }
};
int main() {
  Graph g{{{1, 2}, {2, 3}, {5}, {0}, {5}, {}, {}}, vector<int>(7)};
  for (int i = 0; i < 7; i++) if (g.safe(i)) cout << i << " ";
}

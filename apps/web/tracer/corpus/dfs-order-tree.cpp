// expect: dfs
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> kids = {{1, 2}, {3, 4}, {5}, {}, {}, {}};
vector<int> order;
void walk(int u) {
  order.push_back(u);
  for (int v : kids[u]) walk(v);
}
int main() {
  walk(0);
  for (int x : order) cout << x << " ";
}

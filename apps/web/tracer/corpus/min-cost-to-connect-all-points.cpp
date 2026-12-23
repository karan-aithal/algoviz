// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> p = {{0,0},{2,2},{3,10},{5,2},{7,0}};
  vector<bool> used(p.size(), false);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> heap;
  heap.push({0, 0});
  int total = 0, taken = 0;
  while (taken < p.size()) {
    auto [d, u] = heap.top(); heap.pop();
    if (used[u]) continue;
    used[u] = true; total += d; taken++;
    for (int v = 0; v < p.size(); v++)
      if (!used[v]) heap.push({abs(p[u][0] - p[v][0]) + abs(p[u][1] - p[v][1]), v});
  }
  cout << total;
}

// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
map<char, map<char, int>> pipes = {{'s', {{'a', 4}, {'b', 1}}}, {'a', {{'t', 1}}}, {'b', {{'a', 2}, {'t', 6}}}, {'t', {}}};
int main() {
  map<char, int> cost;
  for (auto& [n, x] : pipes) cost[n] = 1000;
  cost['s'] = 0;
  set<char> open;
  for (auto& [n, x] : pipes) open.insert(n);
  while (!open.empty()) {
    char u = *min_element(open.begin(), open.end(), [&](char a, char b) { return cost[a] < cost[b]; });
    open.erase(u);
    for (auto [v, w] : pipes[u]) cost[v] = min(cost[v], cost[u] + w);
  }
  cout << cost['t'];
}

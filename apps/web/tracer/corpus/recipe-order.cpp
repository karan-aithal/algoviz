// expect: topological-sort
// allow: bfs,dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<char, set<char>> needs = {{'a', {}}, {'b', {'a'}}, {'c', {'a', 'b'}}, {'d', {'c'}}, {'e', {'b'}}};
  string plan;
  while (!needs.empty()) {
    auto ready = find_if(needs.begin(), needs.end(), [](auto& p) { return p.second.empty(); });
    if (ready == needs.end()) { cout << "stuck"; return 1; }
    char done = ready->first;
    plan += done;
    needs.erase(ready);
    for (auto& [k, rest] : needs) rest.erase(done);
  }
  cout << plan;
}

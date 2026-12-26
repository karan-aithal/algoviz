// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, vector<pair<int, int>>> hose;
  auto lay = [&](int a, int b, int m) { hose[a].push_back({m, b}); hose[b].push_back({m, a}); };
  lay(1, 2, 4); lay(1, 3, 1); lay(2, 3, 2); lay(3, 4, 7); lay(2, 4, 3);
  set<int> wet;
  multiset<pair<int, int>> next = {{0, 1}};
  int metres = 0;
  while (!next.empty()) {
    auto [m, at] = *next.begin();
    next.erase(next.begin());
    if (!wet.insert(at).second) continue;
    metres += m;
    for (auto& h : hose[at]) if (!wet.count(h.second)) next.insert(h);
  }
  cout << metres;
}

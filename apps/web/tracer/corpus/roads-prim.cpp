// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<pair<int, int>>> road(5);
  auto lay = [&](int a, int b, int km) { road[a].push_back({b, km}); road[b].push_back({a, km}); };
  lay(0, 1, 2); lay(0, 3, 6); lay(1, 2, 3); lay(1, 3, 8); lay(1, 4, 5); lay(2, 4, 7);
  set<int> built = {0};
  int total = 0;
  while (built.size() < 5) {
    int best = INT_MAX, pick = -1;
    for (int u : built) for (auto [v, km] : road[u]) if (!built.count(v) && km < best) { best = km; pick = v; }
    built.insert(pick);
    total += best;
  }
  cout << total;
}

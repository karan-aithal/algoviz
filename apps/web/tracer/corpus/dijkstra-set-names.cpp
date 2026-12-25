// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, map<string, int>> road = {{"A", {{"B", 4}, {"C", 1}}}, {"B", {{"D", 1}}}, {"C", {{"B", 2}, {"D", 5}}}, {"D", {}}};
  map<string, int> best;
  for (auto& r : road) best[r.first] = 1000;
  best["A"] = 0;
  set<pair<int, string>> open = {{0, "A"}};
  while (!open.empty()) {
    auto [d, at] = *open.begin();
    open.erase(open.begin());
    for (auto& [to, w] : road[at]) {
      if (d + w < best[to]) {
        open.erase({best[to], to});
        best[to] = d + w;
        open.insert({best[to], to});
      }
    }
  }
  cout << best["D"];
}

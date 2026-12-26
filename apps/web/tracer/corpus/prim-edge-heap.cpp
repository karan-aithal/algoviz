// expect: prim
#include <bits/stdc++.h>
using namespace std;
struct Edge { int to, cost; };
int main() {
  vector<vector<Edge>> g(5);
  auto link = [&](int a, int b, int c) { g[a].push_back({b, c}); g[b].push_back({a, c}); };
  link(0, 1, 2); link(0, 3, 6); link(1, 2, 3); link(1, 3, 8); link(1, 4, 5); link(2, 4, 7); link(3, 4, 9);
  auto worse = [](const Edge& a, const Edge& b) { return a.cost > b.cost; };
  priority_queue<Edge, vector<Edge>, decltype(worse)> cut(worse);
  vector<bool> in(5);
  cut.push({0, 0});
  int total = 0, joined = 0;
  while (!cut.empty() && joined < 5) {
    Edge e = cut.top(); cut.pop();
    if (in[e.to]) continue;
    in[e.to] = true;
    joined++;
    total += e.cost;
    for (const Edge& f : g[e.to]) if (!in[f.to]) cut.push(f);
  }
  cout << total;
}

// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
struct Net {
  unordered_map<int, vector<pair<int, int>>> to;
  void wire(int a, int b, int ms) { to[a].push_back({b, ms}); }
  int slowest(int from, int n) {
    unordered_map<int, int> at;
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> q;
    q.push({0, from});
    while (!q.empty()) {
      pair<int, int> now = q.top(); q.pop();
      if (at.count(now.second)) continue;
      at[now.second] = now.first;
      for (auto& e : to[now.second]) if (!at.count(e.first)) q.push({now.first + e.second, e.first});
    }
    int worst = 0;
    for (auto& a : at) worst = max(worst, a.second);
    return (int)at.size() == n ? worst : -1;
  }
};
int main() {
  Net net;
  net.wire(2, 1, 1); net.wire(2, 3, 4); net.wire(3, 4, 1); net.wire(1, 3, 2);
  cout << net.slowest(2, 4);
}

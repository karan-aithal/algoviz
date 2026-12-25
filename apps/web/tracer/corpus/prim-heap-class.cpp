// expect: prim
#include <bits/stdc++.h>
using namespace std;
class MST {
  vector<vector<pair<int, int>>> adj;
public:
  MST(int n) : adj(n) {}
  void link(int a, int b, int w) { adj[a].push_back({b, w}); adj[b].push_back({a, w}); }
  int cost() {
    vector<bool> in(adj.size());
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    pq.push({0, 0});
    int sum = 0;
    while (!pq.empty()) {
      auto [w, u] = pq.top();
      pq.pop();
      if (in[u]) continue;
      in[u] = true;
      sum += w;
      for (auto [v, c] : adj[u]) if (!in[v]) pq.push({c, v});
    }
    return sum;
  }
};
int main() {
  MST m(5);
  m.link(0, 1, 2); m.link(0, 3, 6); m.link(1, 2, 3); m.link(1, 3, 8); m.link(1, 4, 5); m.link(2, 4, 7);
  cout << m.cost();
}

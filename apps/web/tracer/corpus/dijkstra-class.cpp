// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
class Roads {
  struct Way { int to, km; };
  vector<vector<Way>> out;
public:
  Roads(int n) : out(n) {}
  void join(int a, int b, int km) { out[a].push_back({b, km}); out[b].push_back({a, km}); }
  int shortest(int s, int t) {
    vector<int> km(out.size(), INT_MAX);
    using P = pair<int, int>;
    priority_queue<P, vector<P>, greater<P>> pq;
    pq.emplace(km[s] = 0, s);
    while (!pq.empty()) {
      auto [d, u] = pq.top();
      pq.pop();
      if (d > km[u]) continue;
      for (const Way& w : out[u])
        if (int nd = d + w.km; nd < km[w.to]) pq.emplace(km[w.to] = nd, w.to);
    }
    return km[t];
  }
};
int main() {
  Roads r(5);
  r.join(0, 1, 4); r.join(0, 2, 1); r.join(2, 1, 2); r.join(1, 3, 5); r.join(3, 4, 3);
  cout << r.shortest(0, 4);
}

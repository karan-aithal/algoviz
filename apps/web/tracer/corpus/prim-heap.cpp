// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
  vector<int> key(5, INT_MAX);
  vector<bool> in(5, false);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  key[0] = 0;
  pq.push({0, 0});
  int sum = 0;
  while (!pq.empty()) {
    int u = pq.top().second;
    pq.pop();
    if (in[u]) continue;
    in[u] = true;
    sum += key[u];
    for (auto& e : g[u]) {
      if (!in[e.first] && e.second < key[e.first]) {
        key[e.first] = e.second;
        pq.push({key[e.first], e.first});
      }
    }
  }
  cout << sum;
}

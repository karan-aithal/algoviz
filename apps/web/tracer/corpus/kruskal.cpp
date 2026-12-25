// expect: union-find, kruskal
#include <bits/stdc++.h>
using namespace std;
struct Edge { int a, b, w; };
int root[6];
int find(int x) {
  while (root[x] != x) {
    root[x] = root[root[x]];
    x = root[x];
  }
  return x;
}
int main() {
  vector<Edge> es = {{0,1,7},{0,3,5},{1,2,8},{1,3,9},{2,4,5},{3,4,15},{3,5,6},{4,5,8}};
  sort(es.begin(), es.end(), [](const Edge& p, const Edge& q) { return p.w < q.w; });
  for (int i = 0; i < 6; i++) root[i] = i;
  int cost = 0;
  for (auto& e : es) {
    int x = find(e.a), y = find(e.b);
    if (x == y) continue;
    root[x] = y;
    cost += e.w;
  }
  cout << cost;
}

// expect: bellman-ford
#include <bits/stdc++.h>
using namespace std;
int main() {
  struct E { int u, v; long long w; };
  vector<E> es = {{0, 1, 1}, {1, 2, -3}, {2, 3, 2}, {3, 1, -1}, {0, 4, 5}};
  vector<long long> d(5, 1e15);
  d[0] = 0;
  bool loop = false;
  for (int round = 1; round <= 5; round++)
    for (auto& [u, v, w] : es)
      if (d[u] < 1e15 && d[u] + w < d[v]) {
        d[v] = d[u] + w;
        if (round == 5) loop = true;
      }
  cout << (loop ? "negative cycle" : "fine");
}

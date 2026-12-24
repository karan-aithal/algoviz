// expect: bellman-ford
#include <bits/stdc++.h>
using namespace std;
struct Edge { int a, b, w; };
int main() {
  vector<Edge> e = {{0, 1, 6}, {0, 2, 7}, {1, 3, 5}, {2, 3, -3}, {2, 1, 8}, {3, 4, 2}};
  vector<long long> d(5, 1e15);
  d[0] = 0;
  for (int round = 1; round < 5; round++) {
    bool any = false;
    for (const Edge& x : e) {
      if (d[x.a] < 1e15 && d[x.a] + x.w < d[x.b]) {
        d[x.b] = d[x.a] + x.w;
        any = true;
      }
    }
    if (!any) break;
  }
  for (auto x : d) cout << x << " ";
}

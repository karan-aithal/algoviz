// expect: union-find,kruskal
#include <bits/stdc++.h>
using namespace std;
struct Dsu {
  vector<int> up;
  Dsu(int n) : up(n) { iota(up.begin(), up.end(), 0); }
  int top(int x) { return up[x] == x ? x : up[x] = top(up[x]); }
  bool join(int a, int b) {
    a = top(a), b = top(b);
    if (a == b) return false;
    up[b] = a;
    return true;
  }
};
int main() {
  vector<tuple<int, int, int>> e = {{4, 0, 1}, {1, 1, 2}, {3, 0, 2}, {2, 2, 3}, {5, 1, 3}};
  sort(e.begin(), e.end());
  Dsu d(4);
  int sum = 0;
  for (auto [w, a, b] : e) if (d.join(a, b)) sum += w;
  cout << sum;
}

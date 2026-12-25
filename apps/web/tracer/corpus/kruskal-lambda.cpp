// expect: union-find, kruskal
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<array<int,3>> e = {{4, 0, 1}, {1, 1, 2}, {3, 0, 2}, {7, 2, 3}, {2, 3, 4}};
  sort(e.begin(), e.end());
  vector<int> boss(5);
  for (int i = 0; i < 5; i++) boss[i] = i;
  function<int(int)> top = [&](int x) {
    return boss[x] == x ? x : boss[x] = top(boss[x]);
  };
  int total = 0;
  for (auto [w, a, b] : e) {
    a = top(a);
    b = top(b);
    if (a != b) {
      boss[a] = b;
      total += w;
    }
  }
  cout << total;
}

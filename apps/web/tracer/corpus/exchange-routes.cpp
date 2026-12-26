// expect: bellman-ford
#include <bits/stdc++.h>
using namespace std;
int main() {
  struct Road { int from, to, toll; };
  list<Road> roads = {{0, 1, 6}, {0, 2, 7}, {1, 3, 5}, {2, 3, -3}, {3, 1, -2}, {1, 4, 2}, {3, 4, 9}};
  vector<int> toll(5, 9999);
  toll[0] = 0;
  bool better = true;
  while (better) {
    better = false;
    for (auto& r : roads) {
      int t = toll[r.from] + r.toll;
      if (toll[r.from] != 9999 && t < toll[r.to]) { toll[r.to] = t; better = true; }
    }
  }
  for (int t : toll) cout << t << ' ';
}

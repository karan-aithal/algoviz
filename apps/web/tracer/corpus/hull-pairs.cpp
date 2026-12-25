// expect: convex-hull
// allow: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
typedef pair<int, int> pt;
int turn(pt a, pt b, pt c) { return (b.first - a.first) * (c.second - a.second) - (b.second - a.second) * (c.first - a.first); }
int main() {
  vector<pt> p = {{1, 1}, {2, 5}, {3, 3}, {5, 3}, {3, 2}, {2, 2}};
  sort(p.begin(), p.end());
  vector<pt> up, down;
  for (pt q : p) {
    while (up.size() > 1 && turn(up[up.size() - 2], up.back(), q) >= 0) up.pop_back();
    while (down.size() > 1 && turn(down[down.size() - 2], down.back(), q) <= 0) down.pop_back();
    up.push_back(q);
    down.push_back(q);
  }
  cout << up.size() + down.size() - 2;
}

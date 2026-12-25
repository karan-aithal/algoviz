// expect: convex-hull
// allow: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
struct P { int x, y; };
long cross(P o, P a, P b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
int main() {
  vector<P> pts = {{0, 0}, {4, 0}, {4, 4}, {0, 4}, {2, 2}, {1, 3}, {3, 1}};
  sort(pts.begin(), pts.end(), [](P a, P b) { return a.x < b.x || (a.x == b.x && a.y < b.y); });
  vector<P> hull;
  for (auto p : pts) {
    while (hull.size() >= 2 && cross(hull[hull.size() - 2], hull.back(), p) <= 0) hull.pop_back();
    hull.push_back(p);
  }
  size_t lower = hull.size() + 1;
  for (int i = (int)pts.size() - 2; i >= 0; i--) {
    while (hull.size() >= lower && cross(hull[hull.size() - 2], hull.back(), pts[i]) <= 0) hull.pop_back();
    hull.push_back(pts[i]);
  }
  hull.pop_back();
  cout << hull.size();
}

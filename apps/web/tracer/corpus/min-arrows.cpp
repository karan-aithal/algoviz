// expect: interval-scheduling
#include <bits/stdc++.h>
using namespace std;
int findMinArrows(vector<vector<int>>& points) {
  sort(points.begin(), points.end(), [](auto& a, auto& b) { return a[1] < b[1]; });
  int arrows = 1, end = points[0][1];
  for (auto& p : points) {
    if (p[0] > end) {
      arrows++;
      end = p[1];
    }
  }
  return arrows;
}
int main() {
  vector<vector<int>> p = {{10, 16}, {2, 8}, {1, 6}, {7, 12}};
  cout << findMinArrows(p);
}

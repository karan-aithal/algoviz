// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> panel = {{0, 0}, {3, 0}, {3, 4}, {6, 4}, {0, 5}};
  auto far = [&](int a, int b) { return hypot(panel[a].first - panel[b].first, panel[a].second - panel[b].second); };
  vector<double> gap(5, 1e18);
  vector<char> linked(5);
  double wire = 0;
  for (int cur = 0, k = 1; k < 5; k++) {
    linked[cur] = 1;
    int pick = -1;
    for (int j = 0; j < 5; j++) {
      if (linked[j]) continue;
      gap[j] = min(gap[j], far(cur, j));
      if (pick < 0 || gap[j] < gap[pick]) pick = j;
    }
    wire += gap[pick];
    cur = pick;
  }
  cout << wire;
}

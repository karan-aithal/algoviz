// expect: stable-matching
// allow: bipartite-matching
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> men = {{0, 1, 2}, {1, 0, 2}, {0, 1, 2}}, women = {{1, 0, 2}, {0, 1, 2}, {0, 1, 2}};
  vector<int> wife(3, -1), husband(3, -1), asked(3, 0);
  queue<int> single;
  for (int m = 0; m < 3; m++) single.push(m);
  while (!single.empty()) {
    int m = single.front();
    int w = men[m][asked[m]++];
    int now = husband[w];
    auto rank = [&](int who) { return find(women[w].begin(), women[w].end(), who) - women[w].begin(); };
    if (now == -1 || rank(m) < rank(now)) {
      single.pop();
      husband[w] = m;
      wife[m] = w;
      if (now != -1) { wife[now] = -1; single.push(now); }
    }
  }
  for (int w : wife) cout << w << " ";
}

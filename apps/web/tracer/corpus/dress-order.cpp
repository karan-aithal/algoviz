// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> what = {"socks", "shoes", "pants", "belt", "shirt"};
  bool before[5][5] = {};
  before[0][1] = before[2][1] = before[2][3] = before[4][3] = true;
  vector<bool> on(5);
  for (int n = 0; n < 5; n++) {
    for (int i = 0; i < 5; i++) {
      if (on[i]) continue;
      bool free = true;
      for (int j = 0; j < 5; j++) if (before[j][i] && !on[j]) free = false;
      if (free) { on[i] = true; cout << what[i] << ' '; break; }
    }
  }
}

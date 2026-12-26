// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<int> v = {5, 4, 3, 3, 2, 2, 1};
int side[4];
bool fill(size_t i, int want) {
  if (i == v.size()) return true;
  for (int k = 0; k < 4; k++) {
    if (side[k] + v[i] > want) continue;
    side[k] += v[i];
    if (fill(i + 1, want)) return true;
    side[k] -= v[i];
    if (side[k] == 0) break;
  }
  return false;
}
int main() { cout << fill(0, 5); }

// expect: binary-lifting
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int up[4][8];
int main() {
  int parent[] = {0, 0, 0, 1, 1, 3, 5, 6};
  for (int v = 0; v < 8; v++) up[0][v] = parent[v];
  for (int k = 1; k < 4; k++) {
    for (int v = 0; v < 8; v++) {
      up[k][v] = up[k - 1][up[k - 1][v]];
    }
  }
  int v = 7, steps = 5;
  for (int k = 0; k < 4; k++) {
    if (steps >> k & 1) v = up[k][v];
  }
  cout << v;
}

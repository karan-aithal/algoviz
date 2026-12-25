// expect: bellman-ford
#include <bits/stdc++.h>
using namespace std;
int main() {
  int from[] = {0, 0, 1, 1, 3}, to[] = {1, 2, 2, 3, 2}, w[] = {4, 5, -3, 6, 2};
  int d[4] = {0, 1000000, 1000000, 1000000};
  bool moved = true;
  for (int round = 0; round < 3 && moved; round++) {
    moved = false;
    for (int e = 0; e < 5; e++) {
      int via = d[from[e]] + w[e];
      if (via < d[to[e]]) { d[to[e]] = via; moved = true; }
    }
  }
  cout << d[2];
}

// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int eggs = 2, floors = 10;
  vector<vector<int>> t(eggs + 1, vector<int>(floors + 1, 0));
  for (int f = 1; f <= floors; f++) t[1][f] = f;
  for (int e = 2; e <= eggs; e++)
    for (int f = 1; f <= floors; f++) {
      t[e][f] = INT_MAX;
      for (int x = 1; x <= f; x++)
        t[e][f] = min(t[e][f], 1 + max(t[e - 1][x - 1], t[e][f - x]));
    }
  cout << t[eggs][floors];
}

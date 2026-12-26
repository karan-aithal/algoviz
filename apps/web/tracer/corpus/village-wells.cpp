// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  int cost[5][5] = {{0, 4, 9, 7, 3}, {4, 0, 2, 8, 6}, {9, 2, 0, 5, 7}, {7, 8, 5, 0, 1}, {3, 6, 7, 1, 0}};
  set<int> out = {1, 2, 3, 4}, in = {0};
  int total = 0;
  while (!out.empty()) {
    int bestTo = -1, best = INT_MAX;
    for (int a : in) for (int b : out) if (cost[a][b] < best) { best = cost[a][b]; bestTo = b; }
    total += best;
    out.erase(bestTo);
    in.insert(bestTo);
  }
  cout << total;
}

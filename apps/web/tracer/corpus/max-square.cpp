// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int grid[4][5] = {{1,0,1,1,1},{1,0,1,1,1},{1,1,1,1,1},{1,0,0,1,0}};
  int side[4][5] = {}, best = 0;
  for (int i = 0; i < 4; i++) {
    for (int j = 0; j < 5; j++) {
      if (!grid[i][j]) continue;
      if (i == 0 || j == 0) side[i][j] = 1;
      else side[i][j] = min(side[i-1][j-1], min(side[i-1][j], side[i][j-1])) + 1;
      best = max(best, side[i][j]);
    }
  }
  printf("%d\n", best * best);
}

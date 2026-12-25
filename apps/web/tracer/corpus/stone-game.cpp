// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> piles{5, 3, 4, 5, 8, 2};
  int n = piles.size();
  vector<vector<int>> lead(n, vector<int>(n));
  for (int i = 0; i < n; i++) lead[i][i] = piles[i];
  for (int gap = 1; gap < n; gap++)
    for (int l = 0; l + gap < n; l++) {
      int r = l + gap;
      lead[l][r] = max(piles[l] - lead[l + 1][r], piles[r] - lead[l][r - 1]);
    }
  cout << (lead[0][n - 1] > 0 ? "first" : "second");
}

// expect: sparse-table
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {7, 2, 3, 0, 5, 10, 3, 12};
  int n = a.size();
  vector<vector<int>> st(4, vector<int>(n));
  st[0] = a;
  for (int j = 1; j < 4; j++) {
    for (int i = 0; i + (1 << j) <= n; i++) {
      st[j][i] = min(st[j - 1][i], st[j - 1][i + (1 << (j - 1))]);
    }
  }
  int l = 1, r = 6, k = 2;
  cout << min(st[k][l], st[k][r - (1 << k) + 1]);
}

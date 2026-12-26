// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  const int n = 5;
  int t[n][n];
  for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) t[i][j] = (i + 1) * (j + 1);
  for (auto& row : t) { for (int x : row) cout << setw(4) << x; cout << '\n'; }
}

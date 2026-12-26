// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> a = {{1, 2}, {3, 4}, {5, 6}}, b = {{6, 5}, {4, 3}, {2, 1}}, c(3, vector<int>(2));
  for (int i = 0; i < 3; i++) for (int j = 0; j < 2; j++) c[i][j] = a[i][j] + b[i][j];
  for (auto& r : c) cout << r[0] << " " << r[1] << "\n";
}

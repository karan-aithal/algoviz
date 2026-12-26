// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 5, sum = 0;
  vector<vector<int>> m(n, vector<int>(n));
  for (int i = 0; i < n * n; i++) m[i / n][i % n] = i;
  for (int i = 0; i < n; i++) sum += m[0][i] + m[n - 1][i];
  for (int i = 1; i < n - 1; i++) sum += m[i][0] + m[i][n - 1];
  cout << sum;
}

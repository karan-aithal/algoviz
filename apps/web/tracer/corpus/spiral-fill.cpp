// expect: spiral
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 4, r = 0, c = 0, d = 0;
  int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
  vector<vector<int>> m(n, vector<int>(n, 0));
  for (int k = 1; k <= n * n; k++) {
    m[r][c] = k;
    int a = r + dr[d], b = c + dc[d];
    if (a < 0 || b < 0 || a >= n || b >= n || m[a][b]) d = (d + 1) % 4;
    r += dr[d];
    c += dc[d];
  }
  cout << m[1][1];
}

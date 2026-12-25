// expect: union-find
#include <bits/stdc++.h>
using namespace std;
int root[9];
int find(int x) { while (root[x] != x) x = root[x]; return x; }
int main() {
  int g[3][3] = {{1, 1, 0}, {0, 0, 1}, {1, 0, 1}};
  int n = 0;
  for (int i = 0; i < 9; i++) { root[i] = i; n += g[i / 3][i % 3]; }
  for (int r = 0; r < 3; r++)
    for (int c = 0; c < 3; c++) {
      if (!g[r][c]) continue;
      if (r && g[r - 1][c]) { int a = find(r * 3 + c), b = find(r * 3 - 3 + c); if (a != b) { root[a] = b; n--; } }
      if (c && g[r][c - 1]) { int a = find(r * 3 + c), b = find(r * 3 + c - 1); if (a != b) { root[a] = b; n--; } }
    }
  cout << n;
}

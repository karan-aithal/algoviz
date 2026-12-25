// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
int adj[4][4] = {{0, 1, 1, 1}, {1, 0, 1, 0}, {1, 1, 0, 1}, {1, 0, 1, 0}};
int colour[4];
bool paint(int v) {
  if (v == 4) return true;
  for (int c = 1; c <= 3; c++) {
    bool fine = true;
    for (int u = 0; u < 4; u++) if (adj[v][u] && colour[u] == c) fine = false;
    if (!fine) continue;
    colour[v] = c;
    if (paint(v + 1)) return true;
    colour[v] = 0;
  }
  return false;
}
int main() {
  if (paint(0)) for (int c : colour) cout << c << ' ';
}

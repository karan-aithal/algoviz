// expect: dfs
#include <bits/stdc++.h>
using namespace std;
void pour(char g[4][5], int r, int c, char from, char to) {
  if (r < 0 || r > 3 || c < 0 || c > 4 || g[r][c] != from) return;
  g[r][c] = to;
  pour(g, r - 1, c, from, to); pour(g, r + 1, c, from, to);
  pour(g, r, c - 1, from, to); pour(g, r, c + 1, from, to);
}
int main() {
  char g[4][5] = {{'a', 'a', 'b', 'b', 'a'}, {'a', 'b', 'b', 'a', 'a'}, {'a', 'a', 'a', 'a', 'b'}, {'b', 'b', 'a', 'b', 'b'}};
  pour(g, 0, 0, 'a', '*');
  for (auto& row : g) { cout.write(row, 5); cout << '\n'; }
}

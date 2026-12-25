// expect: dfs
// allow: backtracking
#include <bits/stdc++.h>
using namespace std;
vector<string> b = {"XXXX", "XOOX", "XXOX", "XOXX"};
void keep(int r, int c) {
  if (r < 0 || c < 0 || r >= 4 || c >= 4 || b[r][c] != 'O') return;
  b[r][c] = 'S';
  keep(r + 1, c); keep(r - 1, c); keep(r, c + 1); keep(r, c - 1);
}
int main() {
  for (int i = 0; i < 4; i++) { keep(i, 0); keep(i, 3); keep(0, i); keep(3, i); }
  for (auto& row : b) for (char& c : row) c = c == 'S' ? 'O' : 'X';
  for (auto& row : b) cout << row << "\n";
}

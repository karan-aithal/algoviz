// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
bool go(vector<string>& b, string& w, int k, int r, int c) {
  if (k == w.size()) return true;
  if (r < 0 || c < 0 || r >= b.size() || c >= b[0].size() || b[r][c] != w[k]) return false;
  char keep = b[r][c];
  b[r][c] = '#';
  bool hit = go(b, w, k + 1, r + 1, c) || go(b, w, k + 1, r - 1, c) || go(b, w, k + 1, r, c + 1) || go(b, w, k + 1, r, c - 1);
  b[r][c] = keep;
  return hit;
}
int main() {
  vector<string> b = {"ABCE", "SFCS", "ADEE"};
  string w = "ABCCED";
  bool found = false;
  for (int r = 0; r < 3 && !found; r++)
    for (int c = 0; c < 4 && !found; c++)
      found = go(b, w, 0, r, c);
  cout << found;
}

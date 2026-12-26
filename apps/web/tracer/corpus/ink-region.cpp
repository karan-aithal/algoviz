// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int H, W;
int ink(vector<string>& p, int r, int c) {
  if (r < 0 || c < 0 || r >= H || c >= W || p[r][c] != '#') return 0;
  p[r][c] = '.';
  return 1 + ink(p, r + 1, c) + ink(p, r - 1, c) + ink(p, r, c + 1) + ink(p, r, c - 1);
}
int main() {
  vector<string> p = {"##..", ".#.#", "...#", "#.##"};
  H = p.size(); W = p[0].size();
  vector<int> sizes;
  for (int r = 0; r < H; r++) for (int c = 0; c < W; c++) if (p[r][c] == '#') sizes.push_back(ink(p, r, c));
  for (int s : sizes) cout << s << " ";
}

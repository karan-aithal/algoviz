// expect: dfs
#include <bits/stdc++.h>
using namespace std;
void fill(vector<vector<int>>& img, int r, int c, int from, int to) {
  if (r < 0 || c < 0 || r >= img.size() || c >= img[0].size()) return;
  if (img[r][c] != from) return;
  img[r][c] = to;
  fill(img, r + 1, c, from, to);
  fill(img, r - 1, c, from, to);
  fill(img, r, c + 1, from, to);
  fill(img, r, c - 1, from, to);
}
int main() {
  vector<vector<int>> img = {{1, 1, 1}, {1, 1, 0}, {1, 0, 1}};
  fill(img, 1, 1, 1, 2);
  cout << img[0][0];
}

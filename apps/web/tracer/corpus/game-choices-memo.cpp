// expect: dp
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int memo[10][10];
int play(const vector<int>& v, int i, int j) {
  if (i > j) return 0;
  int& m = memo[i][j];
  if (m != -1) return m;
  int l = v[i] - play(v, i + 1, j), r = v[j] - play(v, i, j - 1);
  return m = max(l, r);
}
int main() { memset(memo, -1, sizeof memo); cout << play({3, 9, 1, 2}, 0, 3); }

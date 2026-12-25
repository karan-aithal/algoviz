// expect: dp
#include <bits/stdc++.h>
using namespace std;
string a = "kitten", b = "sitting";
int memo[8][8];
int go(int i, int j) {
  if (i == a.size()) return b.size() - j;
  if (j == b.size()) return a.size() - i;
  int& r = memo[i][j];
  if (r) return r - 1;
  int best = go(i + 1, j + 1) + (a[i] != b[j]);
  best = min({best, go(i + 1, j) + 1, go(i, j + 1) + 1});
  r = best + 1;
  return best;
}
int main() { cout << go(0, 0); }

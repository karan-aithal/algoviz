// expect: sorting:Quick sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void order(string& s, int lo, int hi) {
  if (lo >= hi) return;
  char pivot = s[hi];
  int spot = lo;
  for (int k = lo; k < hi; k++) if (s[k] < pivot) swap(s[k], s[spot++]);
  swap(s[spot], s[hi]);
  order(s, lo, spot - 1);
  order(s, spot + 1, hi);
}
int main() { string s = "visualize"; order(s, 0, s.size() - 1); cout << s; }

// expect: sorting:Merge sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void arrange(vector<int>& v, int from, int to) {
  if (to - from < 2) return;
  int half = from + (to - from) / 2;
  arrange(v, from, half);
  arrange(v, half, to);
  inplace_merge(v.begin() + from, v.begin() + half, v.begin() + to);
}
int main() {
  vector<int> v = {6, 1, 8, 3, 9, 2, 7};
  arrange(v, 0, v.size());
  for (int x : v) cout << x << " ";
}

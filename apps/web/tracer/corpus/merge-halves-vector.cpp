// expect: sorting:Merge sort
#include <bits/stdc++.h>
using namespace std;
void sortRange(vector<string>& v, int l, int r) {
  if (r - l < 2) return;
  int m = (l + r) / 2;
  sortRange(v, l, m);
  sortRange(v, m, r);
  vector<string> t;
  for (int i = l, j = m; i < m || j < r;) {
    if (j == r || (i < m && v[i] <= v[j])) t.push_back(v[i++]);
    else t.push_back(v[j++]);
  }
  move(t.begin(), t.end(), v.begin() + l);
}
int main() {
  vector<string> v = {"pear", "fig", "plum", "apple", "kiwi", "date"};
  sortRange(v, 0, 6);
  for (auto& s : v) cout << s << ' ';
}

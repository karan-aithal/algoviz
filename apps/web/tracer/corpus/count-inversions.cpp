// expect: sorting:Merge sort
#include <bits/stdc++.h>
using namespace std;
long long sortCount(vector<int>& a, int l, int r) {
  if (r - l <= 1) return 0;
  int m = (l + r) / 2;
  long long inv = sortCount(a, l, m) + sortCount(a, m, r);
  vector<int> tmp;
  int i = l, j = m;
  while (i < m || j < r) {
    if (j == r || (i < m && a[i] <= a[j])) tmp.push_back(a[i++]);
    else { inv += m - i; tmp.push_back(a[j++]); }
  }
  copy(tmp.begin(), tmp.end(), a.begin() + l);
  return inv;
}
int main() {
  vector<int> a = {8, 4, 2, 1, 7, 3};
  cout << sortCount(a, 0, a.size());
}

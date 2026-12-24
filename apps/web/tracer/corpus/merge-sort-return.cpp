// expect: sorting:Merge sort
#include <bits/stdc++.h>
using namespace std;
vector<int> ms(vector<int> v) {
  if (v.size() < 2) return v;
  int m = v.size() / 2;
  vector<int> a = ms(vector<int>(v.begin(), v.begin() + m));
  vector<int> b = ms(vector<int>(v.begin() + m, v.end()));
  vector<int> r;
  int i = 0, j = 0;
  while (i < a.size() || j < b.size()) {
    if (j == b.size() || (i < a.size() && a[i] <= b[j])) r.push_back(a[i++]);
    else r.push_back(b[j++]);
  }
  return r;
}
int main() {
  for (int x : ms({7, 2, 9, 4, 3, 8, 1})) cout << x << " ";
}

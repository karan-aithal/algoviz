// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool has(const vector<int>& v, int x, int from, int to) {
  if (from > to) return false;
  int half = (from + to) / 2;
  if (v[half] == x) return true;
  return v[half] > x ? has(v, x, from, half - 1) : has(v, x, half + 1, to);
}
int main() {
  vector<int> v = {2, 5, 8, 12, 16, 23, 38, 56};
  cout << has(v, 23, 0, v.size() - 1) << has(v, 3, 0, v.size() - 1);
}

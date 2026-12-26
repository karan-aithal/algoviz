// expect: sorting:Merge sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<int> sorted(span<const int> s) {
  if (s.size() <= 1) return {s.begin(), s.end()};
  auto l = sorted(s.first(s.size() / 2)), r = sorted(s.subspan(s.size() / 2));
  vector<int> out;
  merge(l.begin(), l.end(), r.begin(), r.end(), back_inserter(out));
  return out;
}
int main() { vector<int> v = {9, 4, 7, 1, 8, 2}; for (int x : sorted(v)) cout << x << " "; }

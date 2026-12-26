// expect: sorting:Merge sort
#include <bits/stdc++.h>
using namespace std;
vector<int> msort(span<const int> s) {
  if (s.size() < 2) return {s.begin(), s.end()};
  auto a = msort(s.first(s.size() / 2)), b = msort(s.subspan(s.size() / 2));
  vector<int> out(s.size());
  merge(a.begin(), a.end(), b.begin(), b.end(), out.begin());
  return out;
}
int main() {
  vector<int> v = {5, 1, 4, 9, 2, 6};
  for (int x : msort(v)) cout << x << ' ';
}

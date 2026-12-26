// expect: two-pointers
// allow: sorting:Merge sort
#include <bits/stdc++.h>
using namespace std;
vector<string> together(const vector<string>& a, const vector<string>& b) {
  vector<string> all;
  auto x = a.cbegin(), y = b.cbegin();
  while (x != a.cend() && y != b.cend()) all.push_back(*x < *y ? *x++ : *y++);
  all.insert(all.end(), x, a.cend());
  all.insert(all.end(), y, b.cend());
  return all;
}
int main() {
  for (auto& s : together({"abe", "dan", "kim"}, {"bea", "eve", "lou", "max"})) cout << s << ' ';
}

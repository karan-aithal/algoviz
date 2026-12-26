// expect: 
// allow: frequency,hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "loveleetcode";
  array<int, 26> seen{};
  for (char c : s) ++seen[c - 'a'];
  auto it = find_if(s.begin(), s.end(), [&](char c) { return seen[c - 'a'] == 1; });
  cout << (it == s.end() ? -1 : it - s.begin());
}

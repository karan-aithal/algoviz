// expect: bitmask-subsets
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "abc";
  vector<string> out;
  int total = 1 << s.size();
  for (int bits = 0; bits < total; ++bits) {
    string cur;
    for (int j = 0; j < s.size(); ++j)
      if ((bits >> j) & 1) cur += s[j];
    out.push_back(cur);
  }
  for (auto& x : out) cout << "[" << x << "]";
}

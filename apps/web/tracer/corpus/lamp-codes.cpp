// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
vector<string> out;
void build(string& now, int left, int ones) {
  if (left == 0) { if (ones == 0) out.push_back(now); return; }
  now.push_back('0');
  build(now, left - 1, ones);
  now.back() = '1';
  if (ones) build(now, left - 1, ones - 1);
  now.pop_back();
}
int main() { string s; build(s, 4, 2); for (auto& o : out) cout << o << " "; }

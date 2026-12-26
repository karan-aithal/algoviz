// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void place(string s, int open, int shut, int n, vector<string>& all) {
  if (open == n && shut == n) { all.push_back(s); return; }
  if (open < n) place(s + "(", open + 1, shut, n, all);
  if (shut < open) place(s + ")", open, shut + 1, n, all);
}
int main() {
  vector<string> all;
  place("", 0, 0, 3, all);
  for (auto& s : all) cout << s << " ";
}

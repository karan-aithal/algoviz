// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
void build(const string& s, string& cur, vector<bool>& used, vector<string>& out) {
  if (cur.size() == s.size()) { out.push_back(cur); return; }
  for (size_t i = 0; i < s.size(); i++) {
    if (used[i]) continue;
    used[i] = true;
    cur += s[i];
    build(s, cur, used, out);
    cur.pop_back();
    used[i] = false;
  }
}
int main() {
  string s = "abc", cur;
  vector<bool> used(3, false);
  vector<string> out;
  build(s, cur, used, out);
  for (auto& w : out) cout << w << " ";
}

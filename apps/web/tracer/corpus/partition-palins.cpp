// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
vector<vector<string>> res;
vector<string> cur;
bool pal(const string& s) { return s == string(s.rbegin(), s.rend()); }
void go(const string& s, int at) {
  if (at == s.size()) { res.push_back(cur); return; }
  for (int len = 1; at + len <= s.size(); len++) {
    string part = s.substr(at, len);
    if (!pal(part)) continue;
    cur.push_back(part);
    go(s, at + len);
    cur.pop_back();
  }
}
int main() {
  go("aabb", 0);
  cout << res.size();
}

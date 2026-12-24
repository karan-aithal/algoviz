// expect: dp
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "leetcode";
  unordered_set<string> dict = {"leet", "code"};
  vector<bool> ok(s.size() + 1, false);
  ok[0] = true;
  for (int i = 1; i <= s.size(); i++) {
    for (int j = 0; j < i; j++) {
      if (ok[j] && dict.count(s.substr(j, i - j))) {
        ok[i] = true;
        break;
      }
    }
  }
  cout << ok[s.size()];
}

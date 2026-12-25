// expect: dp
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
unordered_set<string> dict = {"cat", "cats", "and", "sand", "dog"};
unordered_map<string, bool> memo;
bool can(const string& s) {
  if (s.empty()) return true;
  if (auto it = memo.find(s); it != memo.end()) return it->second;
  bool ok = false;
  for (int k = 1; k <= s.size() && !ok; k++)
    if (dict.count(s.substr(0, k))) ok = can(s.substr(k));
  return memo[s] = ok;
}
int main() { cout << can("catsandog"); }

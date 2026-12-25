// expect: sliding-window
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "pwwkew";
  set<char> have;
  int from = 0, best = 0, to = 0;
  while (to < s.size()) {
    if (!have.count(s[to])) {
      have.insert(s[to++]);
      best = max(best, to - from);
    } else {
      have.erase(s[from++]);
    }
  }
  cout << best;
}

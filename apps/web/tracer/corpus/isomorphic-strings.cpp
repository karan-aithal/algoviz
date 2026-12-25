// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
bool isIsomorphic(string s, string t) {
  map<char, char> to, from;
  for (int i = 0; i < s.size(); i++) {
    if (to.count(s[i]) && to[s[i]] != t[i]) return false;
    if (from.count(t[i]) && from[t[i]] != s[i]) return false;
    to[s[i]] = t[i];
    from[t[i]] = s[i];
  }
  return true;
}
int main() { cout << isIsomorphic("paper", "title"); }

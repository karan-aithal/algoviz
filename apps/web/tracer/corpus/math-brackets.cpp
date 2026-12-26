// expect: bracket-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "(a[1]+{b})*(c)";
  stack<pair<char, int>> open;
  bool ok = true;
  for (int i = 0; ok && i < (int)s.size(); i++) {
    char c = s[i];
    if (c == '(' || c == '[' || c == '{') open.push({c, i});
    if (c == ')' || c == ']' || c == '}') {
      if (open.empty()) { ok = false; break; }
      char o = open.top().first;
      open.pop();
      ok = (o == '(' && c == ')') || (o == '[' && c == ']') || (o == '{' && c == '}');
    }
  }
  cout << (ok && open.empty());
}

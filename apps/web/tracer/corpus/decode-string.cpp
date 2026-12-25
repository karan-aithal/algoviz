// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "3[a2[c]]", now;
  stack<pair<int, string>> held;
  int n = 0;
  for (char c : s) {
    if (isdigit(c)) n = n * 10 + c - '0';
    else if (c == '[') { held.push({n, now}); now.clear(); n = 0; }
    else if (c == ']') {
      auto [times, before] = held.top();
      held.pop();
      while (times--) before += now;
      now = before;
    } else now += c;
  }
  cout << now;
}

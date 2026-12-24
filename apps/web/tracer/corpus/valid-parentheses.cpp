// expect: bracket-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "([])";
  stack<char> st;
  bool ok = true;
  for (char ch : s) {
    if (ch == '(' || ch == '[' || ch == '{') st.push(ch);
    else {
      if (st.empty()) { ok = false; break; }
      char open = st.top(); st.pop();
      if ((ch == ')' && open != '(') || (ch == ']' && open != '[') || (ch == '}' && open != '{')) { ok = false; break; }
    }
  }
  cout << (ok && st.empty());
}

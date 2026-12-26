// expect: bracket-stack
#include <bits/stdc++.h>
using namespace std;
bool balanced(const string& s) {
  static const map<char, char> open = {{')', '('}, {'}', '{'}, {']', '['}};
  string st;
  for (char c : s) {
    auto it = open.find(c);
    if (it == open.end()) { st.push_back(c); continue; }
    if (st.empty() || st.back() != it->second) return false;
    st.pop_back();
  }
  return st.empty();
}
int main() { cout << balanced("{[()]}") << balanced("([)]"); }

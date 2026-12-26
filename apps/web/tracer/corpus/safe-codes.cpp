// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
bool fits(const string& s) { return s.size() < 2 || s.back() != s[s.size() - 2]; }
void build(string& code, int len, vector<string>& out) {
  if ((int)code.size() == len) { out.push_back(code); return; }
  for (char c = 'A'; c <= 'C'; ++c) {
    code += c;
    if (fits(code)) build(code, len, out);
    code.erase(code.size() - 1);
  }
}
int main() {
  string code;
  vector<string> out;
  build(code, 3, out);
  cout << out.size() << out.front() << out.back();
}

// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
void go(string& s, int i) {
  if (i == s.size()) { cout << s << " "; return; }
  go(s, i + 1);
  if (isalpha(s[i])) {
    s[i] ^= 32;
    go(s, i + 1);
    s[i] ^= 32;
  }
}
int main() { string s = "a1b2"; go(s, 0); }

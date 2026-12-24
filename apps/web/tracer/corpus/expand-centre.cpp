// expect: expand-centre
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "forgeeksskeegfor";
  int start = 0, len = 1;
  for (int i = 0; i < s.size(); i++) {
    for (int odd = 0; odd < 2; odd++) {
      int l = i, r = i + odd;
      while (l >= 0 && r < s.size() && s[l] == s[r]) {
        if (r - l + 1 > len) { start = l; len = r - l + 1; }
        l--;
        r++;
      }
    }
  }
  cout << s.substr(start, len);
}

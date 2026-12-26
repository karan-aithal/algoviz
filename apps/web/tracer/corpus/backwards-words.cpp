// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
void flip(string& s, size_t i, size_t j) { for (; i < j; ++i, --j) { char t = s[i]; s[i] = s[j]; s[j] = t; } }
int main() {
  string s = "red green blue";
  size_t from = 0;
  for (size_t k = 0; k <= s.size(); k++)
    if (k == s.size() || s[k] == ' ') { if (k) flip(s, from, k - 1); from = k + 1; }
  cout << s;
}

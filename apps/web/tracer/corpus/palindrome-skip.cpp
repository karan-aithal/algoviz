// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "A man, a plan, a canal: Panama";
  int i = 0, j = s.length() - 1;
  bool ok = true;
  while (i < j) {
    if (!isalnum(s[i])) { i++; continue; }
    if (!isalnum(s[j])) { j--; continue; }
    if (tolower(s[i++]) != tolower(s[j--])) { ok = false; break; }
  }
  cout << ok;
}

// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  char s[] = "a  bb   c d";
  int w = 0;
  for (int r = 0; s[r]; r++) {
    if (s[r] == ' ' && w > 0 && s[w - 1] == ' ') continue;
    s[w++] = s[r];
  }
  s[w] = 0;
  cout << s;
}

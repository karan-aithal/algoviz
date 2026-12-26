// expect: sorting:Counting sort
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "banana";
  int many[128] = {};
  for (unsigned char c : s) many[c]++;
  int at = 0;
  for (int c = 0; c < 128; c++) while (many[c]-- > 0) s[at++] = c;
  cout << s;
}

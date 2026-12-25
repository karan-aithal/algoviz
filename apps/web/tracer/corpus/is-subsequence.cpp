// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "ace", t = "abcde";
  size_t i = 0;
  for (size_t j = 0; j < t.size() && i < s.size(); j++)
    if (s[i] == t[j]) i++;
  cout << (i == s.size());
}

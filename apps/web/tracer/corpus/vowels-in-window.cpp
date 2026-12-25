// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
bool vowel(char c) { return string("aeiou").find(c) != string::npos; }
int main() {
  string s = "abciiidef";
  int k = 3, now = 0, best = 0;
  for (int i = 0; i < s.size(); i++) {
    now += vowel(s[i]);
    if (i >= k) now -= vowel(s[i - k]);
    best = max(best, now);
  }
  cout << best;
}

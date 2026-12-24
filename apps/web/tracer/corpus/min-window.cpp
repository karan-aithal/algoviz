// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "ADOBECODEBANC", t = "ABC";
  unordered_map<char, int> need;
  for (char c : t) need[c]++;
  int missing = t.size(), l = 0, from = 0, len = INT_MAX;
  for (int r = 0; r < s.size(); r++) {
    if (need[s[r]] > 0) missing--;
    need[s[r]]--;
    while (missing == 0) {
      if (r - l + 1 < len) {
        len = r - l + 1;
        from = l;
      }
      need[s[l]]++;
      if (need[s[l]] > 0) missing++;
      l++;
    }
  }
  cout << s.substr(from, len);
}

// expect: sliding-window
// allow: frequency,hash-lookup
#include <bits/stdc++.h>
using namespace std;
string minWindow(string s, string t) {
  unordered_map<char, int> need;
  for (char c : t) need[c]++;
  int missing = t.size(), l = 0, from = 0, len = INT_MAX;
  for (int r = 0; r < s.size(); r++) {
    if (need[s[r]]-- > 0) missing--;
    while (missing == 0) {
      if (r - l + 1 < len) { len = r - l + 1; from = l; }
      if (++need[s[l++]] > 0) missing++;
    }
  }
  return len == INT_MAX ? "" : s.substr(from, len);
}
int main() { cout << minWindow("ADOBECODEBANC", "ABC"); }

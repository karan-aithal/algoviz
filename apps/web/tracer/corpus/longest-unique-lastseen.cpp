// expect: sliding-window
// allow: hash-lookup,frequency
#include <bits/stdc++.h>
using namespace std;
int lengthOfLongestSubstring(string s) {
  unordered_map<char, int> last;
  int best = 0, start = 0;
  for (int i = 0; i < (int)s.length(); i++) {
    if (last.count(s[i]) && last[s[i]] >= start) start = last[s[i]] + 1;
    last[s[i]] = i;
    best = max(best, i - start + 1);
  }
  return best;
}
int main() { cout << lengthOfLongestSubstring("abcabcdbb"); }

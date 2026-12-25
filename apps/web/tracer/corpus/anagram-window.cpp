// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "cbaebabacd", p = "abc";
  array<int, 26> need{}, have{};
  for (char c : p) need[c - 'a']++;
  for (int i = 0; i < s.size(); i++) {
    have[s[i] - 'a']++;
    if (i >= p.size()) have[s[i - p.size()] - 'a']--;
    if (have == need) cout << i - p.size() + 1 << ' ';
  }
}

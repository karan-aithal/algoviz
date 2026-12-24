// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "cbaebabacd", p = "abc";
  vector<int> need(26), have(26);
  for (char c : p) need[c - 'a']++;
  vector<int> at;
  for (int i = 0; i < s.size(); i++) {
    have[s[i] - 'a']++;
    if (i >= p.size()) have[s[i - p.size()] - 'a']--;
    if (have == need) at.push_back(i - p.size() + 1);
  }
  for (int x : at) cout << x << " ";
}

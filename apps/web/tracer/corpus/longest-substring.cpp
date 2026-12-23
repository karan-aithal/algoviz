// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "abcabcbb";
  unordered_set<char> window;
  int left = 0, best = 0;
  for (int right = 0; right < s.size(); right++) {
    while (window.count(s[right])) { window.erase(s[left]); left++; }
    window.insert(s[right]);
    best = max(best, right - left + 1);
  }
  cout << best;
}

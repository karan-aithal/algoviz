// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "AABABBA";
  int k = 1, cnt[26] = {}, l = 0, top = 0, best = 0;
  for (int r = 0; r < s.size(); r++) {
    top = max(top, ++cnt[s[r] - 'A']);
    if (r - l + 1 - top > k) {
      cnt[s[l] - 'A']--;
      l++;
    }
    best = max(best, r - l + 1);
  }
  cout << best;
}

// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "eceba";
  map<char, int> have;
  int l = 0, best = 0;
  for (int r = 0; r < s.size(); r++) {
    have[s[r]]++;
    while (have.size() > 2) {
      if (--have[s[l]] == 0) have.erase(s[l]);
      l++;
    }
    best = max(best, r - l + 1);
  }
  cout << best;
}

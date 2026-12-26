// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "aababba";
  int k = 1, best = 0, most = 0, i = 0;
  vector<int> n(128);
  for (int j = 0; j < (int)s.size(); j++) {
    most = max(most, ++n[s[j]]);
    if (j - i + 1 - most > k) n[s[i++]]--;
    best = max(best, j - i + 1);
  }
  cout << best;
}

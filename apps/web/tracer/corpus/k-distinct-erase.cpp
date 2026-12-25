// expect: sliding-window
// allow: frequency,hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "eceba";
  map<char, int> have;
  int from = 0, best = 0;
  for (int to = 0; to < s.size(); ++to) {
    ++have[s[to]];
    while (have.size() > 2) {
      if (!--have[s[from]]) have.erase(s[from]);
      ++from;
    }
    best = max(best, to - from + 1);
  }
  cout << best;
}

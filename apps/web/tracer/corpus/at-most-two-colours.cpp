// expect: sliding-window
// allow: hash-lookup,frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string beads = "rrgbbgggr";
  unordered_map<char, int> have;
  int start = 0, best = 0;
  for (int end = 0; end < (int)beads.size(); end++) {
    have[beads[end]]++;
    for (; have.size() > 2; start++)
      if (--have[beads[start]] == 0) have.erase(beads[start]);
    best = max(best, end - start + 1);
  }
  cout << best;
}

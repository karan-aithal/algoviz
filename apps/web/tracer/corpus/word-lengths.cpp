// expect: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  istringstream in("the cat and the owl went to sea in a pea green boat");
  map<size_t, int> tally;
  for (string w; in >> w;) ++tally[w.length()];
  for (auto [len, n] : tally) cout << len << ": " << string(n, '*') << '\n';
}

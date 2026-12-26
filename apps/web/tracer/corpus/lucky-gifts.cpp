// expect: frequency
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, int> votes;
  for (string v : {"tea", "milk", "tea", "juice", "milk", "tea"}) votes[v]++;
  string win;
  for (auto& [name, n] : votes) if (win.empty() || n > votes[win]) win = name;
  cout << win << " " << votes[win];
}

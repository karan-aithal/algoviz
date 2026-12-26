// expect: frequency
// allow: sorting:Sorting,hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> ballots = {"red", "blue", "red", "green", "blue", "red"};
  vector<pair<string, int>> tally;
  for (auto& b : ballots) {
    auto it = find_if(tally.begin(), tally.end(), [&](auto& t) { return t.first == b; });
    if (it == tally.end()) tally.push_back({b, 1});
    else it->second++;
  }
  for (auto& [who, n] : tally) cout << who << n << " ";
}

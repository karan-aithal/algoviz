// expect: dp
// allow: dfs,hash-lookup
#include <bits/stdc++.h>
using namespace std;
long long tile(int n) {
  static map<int, long long> known;
  if (n < 2) return 1;
  if (auto k = known.find(n); k != known.end()) return k->second;
  return known[n] = tile(n - 1) + 2 * tile(n - 2);
}
int main() { cout << tile(9); }

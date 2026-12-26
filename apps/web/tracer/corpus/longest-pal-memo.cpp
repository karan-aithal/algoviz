// expect: dp
// allow: dfs,hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Solver {
  string s;
  map<pair<int, int>, int> memo;
  int go(int i, int j) {
    if (i > j) return 0;
    if (i == j) return 1;
    auto key = make_pair(i, j);
    if (memo.count(key)) return memo[key];
    int best = s[i] == s[j] ? 2 + go(i + 1, j - 1) : max(go(i + 1, j), go(i, j - 1));
    memo[key] = best;
    return best;
  }
};
int main() { Solver x{"bbbab"}; cout << x.go(0, 4); }

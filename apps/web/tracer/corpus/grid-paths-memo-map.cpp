// expect: dp
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
map<pair<int,int>, long long> memo;
long long ways(int r, int c) {
  if (r == 1 || c == 1) return 1;
  auto key = make_pair(r, c);
  auto it = memo.find(key);
  if (it != memo.end()) return it->second;
  long long res = ways(r - 1, c) + ways(r, c - 1);
  memo[key] = res;
  return res;
}
int main() {
  cout << ways(4, 5);
}

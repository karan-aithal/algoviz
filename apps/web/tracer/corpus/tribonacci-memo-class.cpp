// expect: dp
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
class Solution {
  unordered_map<int, long long> cache;
public:
  long long trib(int n) {
    if (n < 2) return n;
    if (n == 2) return 1;
    if (cache.count(n)) return cache[n];
    return cache[n] = trib(n - 1) + trib(n - 2) + trib(n - 3);
  }
};
int main() { Solution s; cout << s.trib(9); }

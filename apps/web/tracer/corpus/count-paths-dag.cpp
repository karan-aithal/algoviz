// expect: dp
// allow: dfs,hash-lookup
#include <bits/stdc++.h>
using namespace std;
map<int, vector<int>> go = {{0, {1, 2}}, {1, {3}}, {2, {3, 4}}, {3, {5}}, {4, {5}}, {5, {}}};
map<int, long> memo;
long ways(int u) {
  if (u == 5) return 1;
  if (auto it = memo.find(u); it != memo.end()) return it->second;
  long sum = 0;
  for (int v : go[u]) sum += ways(v);
  return memo[u] = sum;
}
int main() { cout << ways(0); }

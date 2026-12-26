// expect: union-find
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
unordered_map<int, int> root;
int islands = 0;
int top(int x) {
  if (!root.count(x)) { root[x] = x; islands++; }
  if (root[x] != x) root[x] = top(root[x]);
  return root[x];
}
void join(int a, int b) {
  a = top(a), b = top(b);
  if (a != b) { root[a] = b; islands--; }
}
int main() {
  vector<pair<int, int>> stones = {{0, 0}, {0, 1}, {1, 0}, {1, 2}, {2, 1}, {2, 2}, {5, 5}};
  for (auto& s : stones) join(s.first, ~s.second);
  cout << stones.size() - islands;
}

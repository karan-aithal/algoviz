// expect: dp
#include <bits/stdc++.h>
using namespace std;
int ways(int left, size_t kind, const vector<int>& packs, map<pair<int, size_t>, int>& known) {
  if (left == 0) return 1;
  if (left < 0 || kind == packs.size()) return 0;
  auto key = make_pair(left, kind);
  if (auto it = known.find(key); it != known.end()) return it->second;
  return known[key] = ways(left - packs[kind], kind, packs, known) + ways(left, kind + 1, packs, known);
}
int main() {
  map<pair<int, size_t>, int> known;
  cout << ways(10, 0, {2, 3, 5}, known);
}

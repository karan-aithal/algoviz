// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void choose(const string& items, size_t at, string& bag) {
  if (at == items.size()) { cout << "[" << bag << "]"; return; }
  choose(items, at + 1, bag);
  bag.push_back(items[at]);
  choose(items, at + 1, bag);
  bag.pop_back();
}
int main() { string bag; choose("xyz", 0, bag); }

// expect: kruskal,union-find
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int boss[6];
int chief(int x) { while (boss[x] != x) x = boss[x] = boss[boss[x]]; return x; }
int main() {
  multimap<int, pair<int, int>> wires = {{7, {0, 1}}, {3, {1, 2}}, {1, {0, 2}}, {8, {3, 4}}, {2, {2, 3}}, {5, {4, 5}}, {9, {1, 5}}};
  iota(boss, boss + 6, 0);
  int metres = 0;
  for (auto& [len, ends] : wires) {
    int a = chief(ends.first), b = chief(ends.second);
    if (a == b) continue;
    boss[a] = b;
    metres += len;
  }
  cout << metres;
}

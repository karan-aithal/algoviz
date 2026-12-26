// expect: union-find
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<array<int, 2>> wires = {{1, 2}, {2, 3}, {3, 4}, {1, 4}, {1, 5}};
  vector<int> boss(6);
  for (int i = 0; i < 6; i++) boss[i] = i;
  for (auto [a, b] : wires) {
    int x = a, y = b;
    while (boss[x] != x) { boss[x] = boss[boss[x]]; x = boss[x]; }
    while (boss[y] != y) { boss[y] = boss[boss[y]]; y = boss[y]; }
    if (x == y) { cout << a << "-" << b; break; }
    boss[x] = y;
  }
}

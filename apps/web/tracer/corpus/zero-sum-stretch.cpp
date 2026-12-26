// expect: prefix-sum
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  int v[] = {4, 2, -3, 1, 6, -7, 1};
  set<int> sums = {0};
  int s = 0;
  bool found = false;
  for (int x : v) {
    s += x;
    if (!sums.insert(s).second) { found = true; break; }
  }
  cout << boolalpha << found;
}

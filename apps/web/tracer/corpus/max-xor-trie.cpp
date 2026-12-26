// expect: trie
#include <bits/stdc++.h>
using namespace std;
int kid[200][2], used = 1;
int main() {
  vector<int> a = {3, 10, 5, 25, 2, 8};
  int best = 0;
  for (int x : a) {
    int at = 0;
    for (int b = 4; b >= 0; b--) {
      int& next = kid[at][x >> b & 1];
      if (!next) next = used++;
      at = next;
    }
    int here = 0;
    at = 0;
    for (int b = 4; b >= 0; b--) {
      int bit = x >> b & 1;
      if (kid[at][!bit]) { here |= 1 << b; at = kid[at][!bit]; }
      else at = kid[at][bit];
    }
    best = max(best, here);
  }
  cout << best;
}

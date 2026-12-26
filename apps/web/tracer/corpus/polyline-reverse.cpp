// expect: list-reversal
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct P { int x; P* nx; };
P* flip(P* p, P* before = nullptr) {
  if (!p) return before;
  P* rest = p->nx;
  p->nx = before;
  return flip(rest, p);
}
int main() {
  P* h = nullptr;
  for (int i = 5; i >= 1; i--) h = new P{i, h};
  for (h = flip(h); h; h = h->nx) cout << h->x;
}

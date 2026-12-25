// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct N { int v; N* next; };
N* flip(N* h) {
  if (!h || !h->next) return h;
  N* top = flip(h->next);
  h->next->next = h;
  h->next = nullptr;
  return top;
}
int main() {
  N d{4, nullptr}, c{3, &d}, b{2, &c}, a{1, &b};
  for (N* n = flip(&a); n; n = n->next) cout << n->v;
}

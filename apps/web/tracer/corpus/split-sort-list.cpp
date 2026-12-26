// expect: sorting:Merge sort
// allow: two-pointers,fast-slow
#include <bits/stdc++.h>
using namespace std;
struct N { int v; N* nx; };
N* sorted(N* h) {
  if (!h || !h->nx) return h;
  N *slow = h, *fast = h->nx;
  while (fast && fast->nx) { slow = slow->nx; fast = fast->nx->nx; }
  N* b = slow->nx;
  slow->nx = nullptr;
  N *x = sorted(h), *y = sorted(b);
  N dummy{0, nullptr}, *t = &dummy;
  while (x && y) {
    N*& s = x->v <= y->v ? x : y;
    t->nx = s; t = s; s = s->nx;
  }
  t->nx = x ? x : y;
  return dummy.nx;
}
int main() {
  N* h = nullptr;
  for (int v : {3, 9, 1, 7, 2, 8}) h = new N{v, h};
  for (N* p = sorted(h); p; p = p->nx) cout << p->v << ' ';
}

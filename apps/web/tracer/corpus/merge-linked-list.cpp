// expect: sorting:Merge sort
// allow: two-pointers,fast-slow
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* next; };
Node* join(Node* a, Node* b) {
  if (!a) return b;
  if (!b) return a;
  if (a->v <= b->v) { a->next = join(a->next, b); return a; }
  b->next = join(a, b->next);
  return b;
}
Node* sorted(Node* h) {
  if (!h || !h->next) return h;
  Node *s = h, *f = h->next;
  while (f && f->next) { s = s->next; f = f->next->next; }
  Node* r = s->next;
  s->next = nullptr;
  return join(sorted(h), sorted(r));
}
int main() {
  Node* h = nullptr;
  for (int x : {4, 1, 5, 2, 3}) h = new Node{x, h};
  for (Node* n = sorted(h); n; n = n->next) cout << n->v << ' ';
}

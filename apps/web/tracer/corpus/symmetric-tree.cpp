// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* l; Node* r; };
bool mirror(Node* a, Node* b) {
  if (!a || !b) return a == b;
  return a->v == b->v && mirror(a->l, b->r) && mirror(a->r, b->l);
}
int main() {
  Node a{3, 0, 0}, b{4, 0, 0}, c{4, 0, 0}, d{3, 0, 0}, l{2, &a, &b}, r{2, &c, &d}, root{1, &l, &r};
  cout << mirror(root.l, root.r);
}

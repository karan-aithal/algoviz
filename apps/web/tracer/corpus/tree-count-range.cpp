// expect: dfs
// allow: bst
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node *l = nullptr, *r = nullptr; };
int inside(const Node* n, int a, int b) {
  if (!n) return 0;
  if (n->v < a) return inside(n->r, a, b);
  if (n->v > b) return inside(n->l, a, b);
  return 1 + inside(n->l, a, b) + inside(n->r, a, b);
}
int main() {
  Node a{3}, b{7}, c{5, &a, &b}, d{15}, e{12, nullptr, &d}, root{10, &c, &e};
  cout << inside(&root, 5, 12);
}

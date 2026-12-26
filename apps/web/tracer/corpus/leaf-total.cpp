// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* l; Node* r; };
int leaves(const Node* n) {
  if (!n) return 0;
  if (!n->l && !n->r) return n->v;
  return leaves(n->l) + leaves(n->r);
}
int main() {
  Node a{4, 0, 0}, b{5, 0, 0}, c{6, 0, 0}, d{2, &a, &b}, e{3, 0, &c}, f{1, &d, &e};
  cout << leaves(&f);
}

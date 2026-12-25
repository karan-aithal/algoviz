// expect: dfs
// allow: bst
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node *l, *r; };
void walk(Node* n, int& k, int& ans) {
  if (!n || k <= 0) return;
  walk(n->l, k, ans);
  if (--k == 0) { ans = n->v; return; }
  walk(n->r, k, ans);
}
int main() {
  Node a{1, 0, 0}, c{4, 0, 0}, b{3, &a, &c}, e{8, 0, 0}, root{5, &b, &e};
  int k = 3, ans = -1;
  walk(&root, k, ans);
  cout << ans;
}

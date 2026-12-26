// expect: bst
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct N { int k, h = 1; N *l = nullptr, *r = nullptr; N(int k) : k(k) {} };
int H(N* n) { return n ? n->h : 0; }
void fix(N* n) { n->h = 1 + max(H(n->l), H(n->r)); }
N* right(N* y) { N* x = y->l; y->l = x->r; x->r = y; fix(y); fix(x); return x; }
N* left(N* x) { N* y = x->r; x->r = y->l; y->l = x; fix(x); fix(y); return y; }
N* add(N* n, int k) {
  if (!n) return new N(k);
  if (k < n->k) n->l = add(n->l, k);
  else n->r = add(n->r, k);
  fix(n);
  int tilt = H(n->l) - H(n->r);
  if (tilt > 1) { if (k > n->l->k) n->l = left(n->l); return right(n); }
  if (tilt < -1) { if (k < n->r->k) n->r = right(n->r); return left(n); }
  return n;
}
int main() {
  N* root = nullptr;
  for (int k : {10, 20, 30, 40, 50, 25}) root = add(root, k);
  cout << root->k << " " << root->h;
}

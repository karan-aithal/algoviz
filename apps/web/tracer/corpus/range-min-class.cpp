// expect: segment-tree
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
class MinTree {
  struct Node { int l, r, low; Node *a = nullptr, *b = nullptr; };
  Node* root;
  Node* make(const vector<int>& v, int l, int r) {
    Node* n = new Node{l, r, v[l]};
    if (l < r) {
      int m = (l + r) / 2;
      n->a = make(v, l, m);
      n->b = make(v, m + 1, r);
      n->low = min(n->a->low, n->b->low);
    }
    return n;
  }
  int ask(Node* n, int l, int r) {
    if (r < n->l || n->r < l) return INT_MAX;
    if (l <= n->l && n->r <= r) return n->low;
    return min(ask(n->a, l, r), ask(n->b, l, r));
  }
public:
  MinTree(const vector<int>& v) { root = make(v, 0, v.size() - 1); }
  int least(int l, int r) { return ask(root, l, r); }
};
int main() {
  MinTree t({5, 2, 8, 1, 9, 3});
  cout << t.least(0, 2) << t.least(4, 5) << t.least(1, 4);
}

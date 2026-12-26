// expect: dfs
// allow: bst
#include <bits/stdc++.h>
using namespace std;
struct Node { int key; Node* left; Node* right; };
class Walk {
  stack<Node*> way;
  void down(Node* n) { while (n) { way.push(n); n = n->left; } }
public:
  Walk(Node* root) { down(root); }
  bool more() { return !way.empty(); }
  int next() { Node* n = way.top(); way.pop(); down(n->right); return n->key; }
};
int main() {
  Node a{1, 0, 0}, c{4, 0, 0}, b{3, &a, &c}, e{9, 0, 0}, d{7, &b, &e};
  Walk w(&d);
  while (w.more()) cout << w.next() << " ";
}

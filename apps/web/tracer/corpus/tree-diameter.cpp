// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node {
  int val;
  Node *left, *right;
  Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {}
};
int best = 0;
int depth(Node* n) {
  if (!n) return 0;
  int l = depth(n->left);
  int r = depth(n->right);
  best = max(best, l + r);
  return 1 + max(l, r);
}
int main() {
  Node* root = new Node(1, new Node(2, new Node(4), new Node(5)), new Node(3));
  depth(root);
  cout << best;
}

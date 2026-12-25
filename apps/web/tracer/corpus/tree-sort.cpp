// expect: bst
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int key; Node* left; Node* right; };
Node* add(Node* n, int k) {
  if (!n) return new Node{k, nullptr, nullptr};
  (k < n->key ? n->left : n->right) = add(k < n->key ? n->left : n->right, k);
  return n;
}
void show(Node* n) {
  if (!n) return;
  show(n->left);
  cout << n->key << " ";
  show(n->right);
}
int main() {
  Node* root = nullptr;
  for (int k : {5, 2, 8, 1, 9, 3}) root = add(root, k);
  show(root);
}

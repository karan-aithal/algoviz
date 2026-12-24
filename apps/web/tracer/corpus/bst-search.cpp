// expect: bst
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node* left; Node* right; };
Node* put(Node* at, int x) {
  if (!at) return new Node{x, nullptr, nullptr};
  if (x < at->val) at->left = put(at->left, x);
  else at->right = put(at->right, x);
  return at;
}
int main() {
  Node* root = nullptr;
  for (int x : {5, 3, 8, 1, 4, 9}) root = put(root, x);
  Node* at = root;
  while (at && at->val != 4) at = 4 < at->val ? at->left : at->right;
  cout << (at != nullptr);
}

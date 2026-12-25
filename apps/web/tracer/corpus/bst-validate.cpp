// expect: bst
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node* left; Node* right; Node(int v) : val(v), left(nullptr), right(nullptr) {} };
bool valid(Node* node, long low, long high) {
  if (node == nullptr) return true;
  if (node->val <= low || node->val >= high) return false;
  return valid(node->left, low, node->val) && valid(node->right, node->val, high);
}
int main() {
  Node* root = new Node(8);
  root->left = new Node(4);
  root->right = new Node(12);
  root->left->left = new Node(2);
  root->left->right = new Node(6);
  cout << valid(root, LONG_MIN, LONG_MAX);
}

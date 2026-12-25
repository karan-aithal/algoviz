// expect: bst
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct TreeNode { int key; TreeNode *left = nullptr, *right = nullptr; };
TreeNode* insert(TreeNode* t, int k) {
  if (!t) { t = new TreeNode; t->key = k; return t; }
  if (k < t->key) t->left = insert(t->left, k);
  else t->right = insert(t->right, k);
  return t;
}
TreeNode* erase(TreeNode* t, int k) {
  if (!t) return t;
  if (k < t->key) t->left = erase(t->left, k);
  else if (k > t->key) t->right = erase(t->right, k);
  else {
    if (!t->left) return t->right;
    if (!t->right) return t->left;
    TreeNode* s = t->right;
    while (s->left) s = s->left;
    t->key = s->key;
    t->right = erase(t->right, s->key);
  }
  return t;
}
int main() {
  TreeNode* root = nullptr;
  for (int k : {50, 30, 70, 20, 40, 60, 80}) root = insert(root, k);
  root = erase(root, 50);
  cout << root->key;
}

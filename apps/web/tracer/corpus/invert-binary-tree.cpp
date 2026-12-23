// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct TreeNode { int val; TreeNode* left; TreeNode* right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };
TreeNode* build(vector<int> v) {
  vector<TreeNode*> made;
  for (int x : v) made.push_back(x == -999 ? nullptr : new TreeNode(x));
  for (int i = 0; 2 * i + 1 < made.size(); i++) {
    if (!made[i]) continue;
    made[i]->left = made[2 * i + 1];
    if (2 * i + 2 < made.size()) made[i]->right = made[2 * i + 2];
  }
  return made[0];
}
TreeNode* invert(TreeNode* node) {
  if (!node) return nullptr;
  TreeNode* temp = node->left;
  node->left = node->right;
  node->right = temp;
  invert(node->left);
  invert(node->right);
  return node;
}
int main() {
  TreeNode* root = build({4, 2, 7, 1, 3, 6, 9});
  invert(root);
  cout << root->left->val;
}

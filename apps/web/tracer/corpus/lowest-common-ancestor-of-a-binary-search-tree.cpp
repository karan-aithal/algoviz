// expect: 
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
int main() {
  TreeNode* root = build({6, 2, 8, 0, 4, 7, 9, -999, -999, 3, 5});
  int p = 2, q = 8;
  TreeNode* node = root;
  while (node) {
    if (p < node->val && q < node->val) node = node->left;
    else if (p > node->val && q > node->val) node = node->right;
    else break;
  }
  cout << node->val;
}

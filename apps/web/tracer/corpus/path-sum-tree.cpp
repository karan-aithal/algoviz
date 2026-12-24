// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct TreeNode { int val; TreeNode* left = nullptr; TreeNode* right = nullptr; TreeNode(int v) : val(v) {} };
class Solution {
public:
  bool hasPathSum(TreeNode* root, int sum) {
    if (!root) return false;
    if (!root->left && !root->right) return sum == root->val;
    return hasPathSum(root->left, sum - root->val) || hasPathSum(root->right, sum - root->val);
  }
};
int main() {
  TreeNode* r = new TreeNode(5);
  r->left = new TreeNode(4);
  r->right = new TreeNode(8);
  r->left->left = new TreeNode(11);
  r->right->right = new TreeNode(2);
  cout << Solution().hasPathSum(r, 15);
}

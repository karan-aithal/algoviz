// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct TreeNode { int val; TreeNode* left; TreeNode* right; };
bool isSameTree(TreeNode* p, TreeNode* q) {
  if (!p && !q) return true;
  if (!p || !q || p->val != q->val) return false;
  return isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
}
int main() {
  TreeNode a{2, 0, 0}, b{3, 0, 0}, x{1, &a, &b};
  TreeNode c{2, 0, 0}, d{3, 0, 0}, y{1, &c, &d};
  cout << isSameTree(&x, &y);
}

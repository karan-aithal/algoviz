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
int height(TreeNode* node) {
  if (!node) return 0;
  int l = height(node->left);
  int r = height(node->right);
  if (l < 0 || r < 0 || abs(l - r) > 1) return -1;
  return 1 + max(l, r);
}
int main() {
  TreeNode* root = build({3, 9, 20, -999, -999, 15, 7});
  cout << (height(root) >= 0);
}

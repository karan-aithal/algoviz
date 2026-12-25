// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node *left, *right; };
int answer = INT_MIN;
int gain(Node* n) {
  if (!n) return 0;
  int l = max(gain(n->left), 0);
  int r = max(gain(n->right), 0);
  answer = max(answer, n->val + l + r);
  return n->val + max(l, r);
}
int main() {
  Node a{15, 0, 0}, b{7, 0, 0}, c{20, &a, &b}, d{9, 0, 0}, root{-10, &d, &c};
  gain(&root);
  cout << answer;
}

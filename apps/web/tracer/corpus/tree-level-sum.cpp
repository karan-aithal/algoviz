// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node* left; Node* right; Node(int v) : val(v), left(nullptr), right(nullptr) {} };
int main() {
  Node* root = new Node(1);
  root->left = new Node(7);
  root->right = new Node(0);
  root->left->left = new Node(7);
  root->left->right = new Node(-8);
  queue<Node*> q;
  q.push(root);
  vector<int> sums;
  while (!q.empty()) {
    int size = q.size();
    int sum = 0;
    for (int i = 0; i < size; i++) {
      Node* x = q.front();
      q.pop();
      sum += x->val;
      if (x->left) q.push(x->left);
      if (x->right) q.push(x->right);
    }
    sums.push_back(sum);
  }
  for (int s : sums) cout << s << " ";
}

// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node* left = nullptr; Node* right = nullptr; Node(int v) : val(v) {} };
int main() {
  Node* r = new Node(3);
  r->left = new Node(9); r->right = new Node(20);
  r->right->left = new Node(15); r->right->right = new Node(7);
  vector<Node*> level = {r};
  while (level.size()) {
    double sum = 0;
    vector<Node*> below;
    for (Node* n : level) {
      sum += n->val;
      if (n->left) below.push_back(n->left);
      if (n->right) below.push_back(n->right);
    }
    cout << sum / level.size() << " ";
    level.swap(below);
  }
}

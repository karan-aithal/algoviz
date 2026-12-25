// expect: bst
#include <bits/stdc++.h>
using namespace std;
struct Node { int key; Node *left = nullptr, *right = nullptr; };
int main() {
  Node* root = nullptr;
  for (int k : {50, 30, 70, 20, 40, 60}) {
    Node** at = &root;
    while (*at) at = k < (*at)->key ? &(*at)->left : &(*at)->right;
    *at = new Node{k};
  }
  int steps = 0;
  for (Node* n = root; n && n->key != 60; n = 60 < n->key ? n->left : n->right) steps++;
  cout << steps;
}

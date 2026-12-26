// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node *left = nullptr, *right = nullptr; Node(int v) : v(v) {} };
int main() {
  Node* r = new Node(1);
  r->left = new Node(2); r->right = new Node(3);
  r->left->left = new Node(4); r->left->right = new Node(5); r->right->right = new Node(6);
  size_t wide = 0;
  list<Node*> level = {r};
  while (level.size()) {
    wide = max(wide, level.size());
    for (size_t n = level.size(); n--;) {
      Node* p = level.front();
      level.pop_front();
      for (Node* k : {p->left, p->right}) if (k) level.push_back(k);
    }
  }
  cout << wide;
}

// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node *left, *right; Node(int v, Node* l = 0, Node* r = 0) : v(v), left(l), right(r) {} };
int main() {
  Node* t = new Node(1, new Node(2, new Node(4)), new Node(3, new Node(5), new Node(6)));
  vector<Node*> row{t};
  while (!row.empty()) {
    vector<Node*> below;
    for (Node* n : row) {
      cout << n->v << ' ';
      if (n->left) below.push_back(n->left);
      if (n->right) below.push_back(n->right);
    }
    cout << '\n';
    row = below;
  }
}

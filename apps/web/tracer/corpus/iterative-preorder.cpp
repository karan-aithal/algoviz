// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { char c; Node* l; Node* r; };
int main() {
  Node d{'d', 0, 0}, e{'e', 0, 0}, b{'b', &d, &e}, c{'c', 0, 0}, a{'a', &b, &c};
  stack<Node*> todo;
  todo.push(&a);
  while (!todo.empty()) {
    Node* n = todo.top();
    todo.pop();
    cout << n->c;
    if (n->r) todo.push(n->r);
    if (n->l) todo.push(n->l);
  }
}

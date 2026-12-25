// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* l; Node* r; };
int main() {
  Node d{4, 0, 0}, e{5, 0, 0}, f{6, 0, 0}, b{2, &d, &e}, c{3, 0, &f}, a{1, &b, &c};
  deque<Node*> q{&a};
  bool flip = false;
  while (!q.empty()) {
    int size = q.size();
    vector<int> level(size);
    for (int i = 0; i < size; i++) {
      Node* n = q.front();
      q.pop_front();
      level[flip ? size - 1 - i : i] = n->v;
      if (n->l) q.push_back(n->l);
      if (n->r) q.push_back(n->r);
    }
    for (int x : level) cout << x << ' ';
    flip = !flip;
  }
}

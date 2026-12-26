// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node *left, *right; };
int main() {
  Node e{5, 0, 0}, d{4, 0, 0}, b{2, 0, &e}, c{3, 0, &d}, a{1, &b, &c};
  queue<pair<Node*, int>> q;
  q.emplace(&a, 0);
  map<int, int> last;
  while (!q.empty()) {
    Node* n = q.front().first;
    int depth = q.front().second;
    q.pop();
    if (!n) continue;
    last[depth] = n->val;
    q.emplace(n->left, depth + 1);
    q.emplace(n->right, depth + 1);
  }
  for (auto& [d, v] : last) cout << v << " ";
}

// expect: dfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; vector<Node*> neighbors; Node(int v) : val(v) {} };
unordered_map<Node*, Node*> copies;
Node* cloneGraph(Node* node) {
  if (!node) return nullptr;
  if (copies.count(node)) return copies[node];
  Node* made = new Node(node->val);
  copies[node] = made;
  for (Node* n : node->neighbors) made->neighbors.push_back(cloneGraph(n));
  return made;
}
int main() {
  Node *a = new Node(1), *b = new Node(2), *c = new Node(3);
  a->neighbors = {b, c};
  b->neighbors = {a, c};
  c->neighbors = {a, b};
  cout << cloneGraph(a)->neighbors.size();
}

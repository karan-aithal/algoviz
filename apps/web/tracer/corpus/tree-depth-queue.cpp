// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Node { char id; vector<Node*> kids; };
int main() {
  Node d{'d', {}}, e{'e', {}}, f{'f', {}};
  Node b{'b', {&d, &e}}, c{'c', {&f}};
  Node a{'a', {&b, &c}};
  queue<pair<Node*, int>> q;
  q.push({&a, 0});
  int deepest = 0;
  while (!q.empty()) {
    auto [n, h] = q.front();
    q.pop();
    deepest = max(deepest, h);
    cout << n->id;
    for (Node* k : n->kids) q.push({k, h + 1});
  }
  cout << deepest;
}

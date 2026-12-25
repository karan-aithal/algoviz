// expect: dfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node *l = nullptr, *r = nullptr; };
vector<int> pre = {3, 9, 20, 15, 7}, in = {9, 3, 15, 20, 7};
int at = 0;
Node* build(int lo, int hi) {
  if (lo > hi) return nullptr;
  Node* n = new Node{pre[at++]};
  int mid = find(in.begin(), in.end(), n->v) - in.begin();
  n->l = build(lo, mid - 1);
  n->r = build(mid + 1, hi);
  return n;
}
int main() { cout << build(0, 4)->r->l->v; }

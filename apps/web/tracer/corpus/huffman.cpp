// expect: huffman
// allow: dfs,top-k
#include <bits/stdc++.h>
using namespace std;
struct Node {
  int f; char c; Node *left, *right;
  Node(int f, char c, Node* l = nullptr, Node* r = nullptr) : f(f), c(c), left(l), right(r) {}
};
struct Cmp { bool operator()(Node* a, Node* b) { return a->f > b->f; } };
void codes(Node* n, string s) {
  if (!n) return;
  if (!n->left && !n->right) { cout << n->c << " " << s << "\n"; return; }
  codes(n->left, s + "0");
  codes(n->right, s + "1");
}
int main() {
  priority_queue<Node*, vector<Node*>, Cmp> pq;
  string cs = "abcdef";
  int fs[] = {5, 9, 12, 13, 16, 45};
  for (int i = 0; i < 6; i++) pq.push(new Node(fs[i], cs[i]));
  while (pq.size() > 1) {
    Node* a = pq.top(); pq.pop();
    Node* b = pq.top(); pq.pop();
    pq.push(new Node(a->f + b->f, '-', a, b));
  }
  codes(pq.top(), "");
}

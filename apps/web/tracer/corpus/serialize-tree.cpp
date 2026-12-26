// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Node { char c; Node *l, *r; };
void save(Node* n, string& out) {
  if (!n) { out += '#'; return; }
  out += n->c;
  save(n->l, out);
  save(n->r, out);
}
Node* load(const string& s, int& i) {
  char c = s[i++];
  if (c == '#') return nullptr;
  Node* n = new Node{c, nullptr, nullptr};
  n->l = load(s, i);
  n->r = load(s, i);
  return n;
}
int main() {
  Node d{'d', 0, 0}, e{'e', 0, 0}, b{'b', &d, 0}, c{'c', 0, &e}, a{'a', &b, &c};
  string s, again;
  save(&a, s);
  int i = 0;
  save(load(s, i), again);
  cout << s << " " << (s == again);
}

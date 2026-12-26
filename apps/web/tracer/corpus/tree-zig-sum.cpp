// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct T { int v; unique_ptr<T> l, r; T(int x) : v(x) {} };
int main() {
  auto root = make_unique<T>(1);
  root->l = make_unique<T>(2); root->r = make_unique<T>(3);
  root->l->l = make_unique<T>(4); root->r->r = make_unique<T>(5);
  queue<T*> q;
  q.push(root.get());
  int deepest = 0;
  while (!q.empty()) {
    deepest = 0;
    for (int n = q.size(); n > 0; n--) {
      T* t = q.front(); q.pop();
      deepest += t->v;
      if (t->l) q.push(t->l.get());
      if (t->r) q.push(t->r.get());
    }
  }
  cout << deepest;
}

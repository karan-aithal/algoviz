// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct T { int v; T *l = nullptr, *r = nullptr; };
int best = 0;
int depth(T* t) {
  if (!t) return 0;
  int a = depth(t->l), b = depth(t->r);
  best = max(best, a + b);
  return 1 + max(a, b);
}
int main() {
  T d{4}, e{5}, b{2, &d, &e}, c{3}, a{1, &b, &c};
  depth(&a);
  cout << best;
}

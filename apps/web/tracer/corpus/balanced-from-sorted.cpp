// expect: dfs
// allow: bst
#include <bits/stdc++.h>
using namespace std;
struct T { int v; T *left, *right; };
T* build(const vector<int>& a, int lo, int hi) {
  if (lo > hi) return nullptr;
  int m = (lo + hi) / 2;
  return new T{a[m], build(a, lo, m - 1), build(a, m + 1, hi)};
}
int height(T* t) { return t ? 1 + max(height(t->left), height(t->right)) : 0; }
int main() {
  vector<int> a = {1, 3, 5, 7, 9, 11, 13};
  T* root = build(a, 0, 6);
  cout << height(root);
}

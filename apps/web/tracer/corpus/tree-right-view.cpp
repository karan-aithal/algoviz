// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct T { int v; T *left, *right; T(int x, T* l = 0, T* r = 0) : v(x), left(l), right(r) {} };
int main() {
  T* root = new T(1, new T(2, nullptr, new T(5)), new T(3, nullptr, new T(4)));
  vector<T*> level{root};
  while (!level.empty()) {
    cout << level.back()->v << " ";
    vector<T*> below;
    for (T* t : level) {
      if (t->left) below.push_back(t->left);
      if (t->right) below.push_back(t->right);
    }
    level.swap(below);
  }
}

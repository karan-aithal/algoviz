// expect: union-find
#include <bits/stdc++.h>
using namespace std;
struct Groups {
  vector<int> p, size;
  Groups(int n) : p(n), size(n, 1) { for (int i = 0; i < n; i++) p[i] = i; }
  int root(int x) { return x == p[x] ? x : p[x] = root(p[x]); }
  int merge(int a, int b) {
    a = root(a); b = root(b);
    if (a == b) return size[a];
    if (size[a] < size[b]) swap(a, b);
    p[b] = a;
    return size[a] += size[b];
  }
};
int main() {
  Groups g(7);
  int big = 0;
  for (auto [a, b] : vector<pair<int, int>>{{0, 1}, {2, 3}, {1, 3}, {4, 5}, {5, 6}}) big = max(big, g.merge(a, b));
  cout << big;
}

// expect: union-find
#include <bits/stdc++.h>
using namespace std;
class DSU {
  vector<int> up, sz;
public:
  int groups;
  DSU(int n) : up(n), sz(n, 1), groups(n) { iota(up.begin(), up.end(), 0); }
  int root(int x) { return up[x] == x ? x : up[x] = root(up[x]); }
  bool join(int a, int b) {
    a = root(a);
    b = root(b);
    if (a == b) return false;
    if (sz[a] < sz[b]) swap(a, b);
    up[b] = a;
    sz[a] += sz[b];
    groups--;
    return true;
  }
};
int main() {
  DSU d(6);
  d.join(0, 1);
  d.join(2, 3);
  d.join(1, 3);
  d.join(4, 5);
  d.join(0, 2);
  cout << d.groups;
}

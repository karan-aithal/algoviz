// expect: fenwick-tree
#include <bits/stdc++.h>
using namespace std;
struct BIT {
  vector<int> t;
  BIT(int n) : t(n + 1) {}
  void add(int i, int d) {
    for (; i < t.size(); i += i & -i) {
      t[i] += d;
    }
  }
  int sum(int i) {
    int s = 0;
    while (i > 0) {
      s += t[i];
      i -= i & -i;
    }
    return s;
  }
};
int main() {
  BIT b(8);
  int a[] = {3, 2, 5, 1, 7};
  for (int i = 0; i < 5; i++) b.add(i + 1, a[i]);
  cout << b.sum(4) - b.sum(1);
}

// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 1, 2, 2, 2, 3, 4, 4};
  int w = 1;
  for (int r = 1; r < a.size(); r++) {
    if (a[r] != a[r - 1]) {
      a[w] = a[r];
      w++;
    }
  }
  a.resize(w);
  for (int x : a) cout << x << " ";
}

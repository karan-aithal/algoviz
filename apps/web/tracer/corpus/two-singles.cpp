// expect: xor
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 2, 1, 3, 2, 5};
  int all = 0;
  for (int x : a) all ^= x;
  int bit = all & -all, p = 0, q = 0;
  for (int x : a) if (x & bit) p ^= x; else q ^= x;
  cout << p << " " << q;
}

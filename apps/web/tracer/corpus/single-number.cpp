// expect: xor
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {4, 1, 2, 1, 2};
  int x = 0;
  for (int v : a) x ^= v;
  cout << x;
}

// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 2, 3, 4}, out(4, 1);
  int before = 1, after = 1;
  for (int i = 0; i < 4; i++) { out[i] *= before; before *= a[i]; }
  for (int i = 3; i >= 0; i--) { out[i] *= after; after *= a[i]; }
  for (int x : out) cout << x << ' ';
}

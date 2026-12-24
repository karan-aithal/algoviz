// expect: 
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 2, 3, 4, 5, 6, 7};
  int k = 3, n = a.size();
  vector<int> b(n);
  for (int i = 0; i < n; i++) b[(i + k) % n] = a[i];
  for (int x : b) cout << x << " ";
}

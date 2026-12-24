// expect: xor
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {3, 0, 1, 5, 4};
  int n = 5, acc = 0;
  for (int i = 0; i <= n; i++) acc ^= i;
  for (int i = 0; i < n; i++) acc ^= a[i];
  cout << acc;
}

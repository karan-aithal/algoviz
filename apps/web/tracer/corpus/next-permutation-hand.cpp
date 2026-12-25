// expect: 
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 3, 5, 4, 2};
  int i = a.size() - 2;
  while (i >= 0 && a[i] >= a[i + 1]) i--;
  int j = a.size() - 1;
  while (a[j] <= a[i]) j--;
  swap(a[i], a[j]);
  reverse(a.begin() + i + 1, a.end());
  for (int x : a) cout << x << " ";
}

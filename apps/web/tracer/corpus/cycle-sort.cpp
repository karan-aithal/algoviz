// expect: sorting:Cyclic sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 1, 5, 4, 2};
  int i = 0;
  while (i < a.size()) {
    int c = a[i] - 1;
    if (a[i] != a[c]) swap(a[i], a[c]);
    else i++;
  }
  for (int x : a) cout << x << " ";
}

// expect: sorting:Insertion sort
// allow: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {5, 3, 8, 1, 6};
  size_t at = 0;
  while (at < a.size()) {
    if (at == 0 || a[at - 1] <= a[at]) at++;
    else { swap(a[at], a[at - 1]); at--; }
  }
  for (int x : a) cout << x << ' ';
}

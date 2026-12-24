// expect: sorting:Shell sort
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {23, 12, 1, 8, 34, 54, 2, 3};
  int n = a.size();
  for (int gap = n / 2; gap > 0; gap /= 2) {
    for (int i = gap; i < n; i++) {
      int x = a[i];
      int j = i;
      while (j >= gap && a[j - gap] > x) {
        a[j] = a[j - gap];
        j -= gap;
      }
      a[j] = x;
    }
  }
  cout << a[0];
}

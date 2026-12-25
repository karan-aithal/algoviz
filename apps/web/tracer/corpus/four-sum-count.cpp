// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 0, -1, 0, -2, 2};
  sort(a.begin(), a.end());
  int n = a.size(), found = 0;
  for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++) {
      int l = j + 1, r = n - 1;
      while (l < r) {
        int s = a[i] + a[j] + a[l] + a[r];
        if (s == 0) { found++; l++; r--; }
        else if (s < 0) l++;
        else r--;
      }
    }
  cout << found;
}

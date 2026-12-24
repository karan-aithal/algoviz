// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 1, 2, 2, 3, 4, 4, 8, 8};
  int left = 0, right = a.size() - 1;
  while (left < right) {
    int m = left + (right - left) / 2;
    if (m % 2) m--;
    if (a[m] == a[m + 1]) left = m + 2;
    else right = m;
  }
  cout << a[left];
}

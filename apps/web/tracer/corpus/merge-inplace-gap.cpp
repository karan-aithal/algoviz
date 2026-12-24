// expect: sorting:Shell sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {23, 12, 1, 8, 34, 54, 2, 3};
  int n = 8;
  for (int h = 4; h >= 1; h /= 2)
    for (int i = h; i < n; i++)
      for (int j = i; j >= h && a[j - h] > a[j]; j -= h)
        swap(a[j], a[j - h]);
  for (int x : a) cout << x << " ";
}

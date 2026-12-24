// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {9, 3, 7, 1, 8, 2};
  int n = 6;
  bool ok = false;
  while (!ok) {
    ok = true;
    for (int i = 1; i + 1 < n; i += 2) {
      if (a[i] > a[i + 1]) { swap(a[i], a[i + 1]); ok = false; }
    }
    for (int i = 0; i + 1 < n; i += 2) {
      if (a[i] > a[i + 1]) { swap(a[i], a[i + 1]); ok = false; }
    }
  }
  for (int i = 0; i < n; i++) cout << a[i] << " ";
}

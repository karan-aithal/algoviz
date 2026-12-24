// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
void bubble(int a[], int n) {
  if (n == 1) return;
  for (int i = 0; i < n - 1; i++) {
    if (a[i] > a[i + 1]) {
      int t = a[i];
      a[i] = a[i + 1];
      a[i + 1] = t;
    }
  }
  bubble(a, n - 1);
}
int main() {
  int a[] = {64, 34, 25, 12, 22, 11, 90};
  bubble(a, 7);
  for (int x : a) cout << x << " ";
}

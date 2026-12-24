// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  double a[] = {1, 12, -5, -6, 50, 3};
  int n = 6, k = 4;
  double sum = 0;
  for (int i = 0; i < k; i++) sum += a[i];
  double best = sum;
  for (int i = k; i < n; i++) {
    sum = sum + a[i] - a[i - k];
    if (sum > best) best = sum;
  }
  cout << best / k;
}

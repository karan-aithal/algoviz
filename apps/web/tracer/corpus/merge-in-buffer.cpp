// expect: sorting:Merge sort
#include <bits/stdc++.h>
using namespace std;
double buf[16];
void ms(double* a, int n) {
  if (n <= 1) return;
  int h = n / 2;
  ms(a, h);
  ms(a + h, n - h);
  int i = 0, j = h, k = 0;
  while (k < n) buf[k++] = j >= n || (i < h && a[i] <= a[j]) ? a[i++] : a[j++];
  copy(buf, buf + n, a);
}
int main() {
  double a[] = {2.5, 1.1, 9.3, 4.4, 3.3, 7.0, 0.2};
  ms(a, 7);
  for (double x : a) cout << x << ' ';
}

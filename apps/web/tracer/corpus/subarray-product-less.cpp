// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {10, 5, 2, 6, 3}, limit = 100, count = 0;
  int product = 1, tail = 0;
  for (int head = 0; head < 5; head++) {
    product *= a[head];
    while (tail <= head && product >= limit) { product /= a[tail]; tail++; }
    count += head - tail + 1;
  }
  cout << count;
}

// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {2, 3, 1, 2, 4, 3}, n = 6, want = 7;
  int i = 0, j = 0, sum = 0, best = n + 1;
  while (true) {
    if (sum >= want) { best = min(best, j - i); sum -= a[i++]; }
    else if (j < n) sum += a[j++];
    else break;
  }
  cout << best;
}

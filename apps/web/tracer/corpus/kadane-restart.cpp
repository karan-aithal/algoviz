// expect: kadane
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
  int sum = 0, best = a[0];
  for (int x : a) {
    sum += x;
    if (sum > best) best = sum;
    if (sum < 0) sum = 0;
  }
  cout << best;
}

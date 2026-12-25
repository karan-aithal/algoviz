// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<double> a = {1, 9, 2, 8, 3, 7}, b = a;
  for (int round = 0; round < 3; round++) {
    for (int i = 1; i < 5; i++) b[i] = (a[i - 1] + a[i] + a[i + 1]) / 3;
    a = b;
  }
  for (double x : a) cout << x << ' ';
}

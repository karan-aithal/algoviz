// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
double cubeRoot(double n) {
  double low = 0, high = max(1.0, n);
  for (int i = 0; i < 30; ++i) {
    double middle = (low + high) / 2;
    if (middle * middle * middle > n) high = middle;
    else low = middle;
  }
  return low;
}
int main() { cout << cubeRoot(27); }

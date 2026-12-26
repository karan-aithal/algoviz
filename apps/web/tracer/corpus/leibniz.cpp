// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double pi = 0;
  int sign = 1;
  for (int k = 0; k < 20; k++) { pi += sign * 4.0 / (2 * k + 1); sign = -sign; }
  cout << pi;
}

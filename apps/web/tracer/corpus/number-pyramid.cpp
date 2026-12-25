// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 4;
  for (int row = 1; row <= n; row++) {
    for (int s = 0; s < n - row; s++) cout << ' ';
    for (int k = 1; k <= row; k++) cout << k;
    for (int k = row - 1; k >= 1; k--) cout << k;
    cout << '\n';
  }
}

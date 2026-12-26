// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 5;
  for (int r = 0; r < n; r++) {
    int gap = min(r, n - 1 - r);
    string row(gap, ' ');
    row += string(n - 2 * gap, '*');
    cout << row << "\n";
  }
}

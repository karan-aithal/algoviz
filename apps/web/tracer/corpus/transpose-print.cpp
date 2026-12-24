// expect: 
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
  for (int c = 0; c < 3; c++) {
    for (int r = 0; r < 3; r++)
      cout << m[r][c] << " ";
    cout << "\n";
  }
}

// expect: 
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
  for (int s = 0; s <= 4; s++) {
    for (int r = 0; r < 3; r++) {
      int c = s - r;
      if (c >= 0 && c < 3) cout << m[r][c] << " ";
    }
  }
}

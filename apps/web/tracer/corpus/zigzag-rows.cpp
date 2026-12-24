// expect: 
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
  vector<int> out;
  for (int r = 0; r < 3; r++) {
    if (r % 2 == 0) for (int c = 0; c < 3; c++) out.push_back(m[r][c]);
    else for (int c = 2; c >= 0; c--) out.push_back(m[r][c]);
  }
  cout << out.size();
}

// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[3][3] = {{2, 1, 3}, {6, 5, 4}, {7, 8, 9}};
  vector<int> cur(m[0], m[0] + 3);
  for (int r = 1; r < 3; r++) {
    vector<int> nxt(3);
    for (int c = 0; c < 3; c++) {
      int b = cur[c];
      if (c > 0) b = min(b, cur[c - 1]);
      if (c < 2) b = min(b, cur[c + 1]);
      nxt[c] = b + m[r][c];
    }
    cur = nxt;
  }
  cout << *min_element(cur.begin(), cur.end());
}

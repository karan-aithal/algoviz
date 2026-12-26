// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
struct Row {
  int cell[4] = {0, 3, 0, 1};
  bool ok(int v) { return find(cell, cell + 4, v) == cell + 4; }
  int solve(int at) {
    while (at < 4 && cell[at]) at++;
    if (at == 4) return 1;
    int n = 0;
    for (int v = 1; v <= 4; v++) {
      if (!ok(v)) continue;
      cell[at] = v;
      n += solve(at + 1);
      cell[at] = 0;
    }
    return n;
  }
};
int main() { Row r; cout << r.solve(0); }

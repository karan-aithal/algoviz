// expect: voting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 1, 1, 3, 3, 2, 2, 2};
  int x = 0, y = 1, cx = 0, cy = 0;
  for (int v : a) {
    if (v == x) cx++;
    else if (v == y) cy++;
    else if (!cx) { x = v; cx = 1; }
    else if (!cy) { y = v; cy = 1; }
    else { cx--; cy--; }
  }
  cout << x << " " << y;
}

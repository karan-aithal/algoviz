// expect: spiral
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<char>> g = {{'a','b','c'},{'d','e','f'},{'g','h','i'}};
  int t = 0, b = 2, l = 0, r = 2;
  while (t <= b && l <= r) {
    for (int j = l; j <= r; j++) cout << g[t][j];
    for (int i = t + 1; i <= b; i++) cout << g[i][r];
    if (t < b) for (int j = r - 1; j >= l; j--) cout << g[b][j];
    if (l < r) for (int i = b - 1; i > t; i--) cout << g[i][l];
    t++; b--; l++; r--;
  }
  cout << endl;
}

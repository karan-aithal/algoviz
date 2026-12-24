// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> m = {{1, 3, 5, 7}, {10, 11, 16, 20}, {23, 30, 34, 60}};
  int target = 16, a = 0, b = 11;
  bool hit = false;
  while (a <= b) {
    int c = (a + b) / 2;
    int v = m[c / 4][c % 4];
    if (v == target) {
      hit = true;
      break;
    }
    if (v < target) a = c + 1;
    else b = c - 1;
  }
  cout << hit;
}

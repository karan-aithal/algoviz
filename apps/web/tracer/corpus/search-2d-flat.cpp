// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool has(vector<vector<int>>& m, int target) {
  int rows = m.size(), cols = m[0].size();
  int start = 0, stop = rows * cols - 1;
  while (start <= stop) {
    int half = start + (stop - start) / 2;
    int value = m[half / cols][half % cols];
    if (value == target) return true;
    if (value < target) start = half + 1;
    else stop = half - 1;
  }
  return false;
}
int main() {
  vector<vector<int>> m = {{1, 3, 5, 7}, {10, 11, 16, 20}, {23, 30, 34, 60}};
  cout << has(m, 34);
}

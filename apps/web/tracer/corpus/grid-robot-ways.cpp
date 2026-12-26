// expect: dp
#include <bits/stdc++.h>
using namespace std;
int walk(int r, int c, int R, int C, int* seen) {
  if (r == R - 1 && c == C - 1) return 1;
  if (r >= R || c >= C) return 0;
  int& slot = seen[r * C + c];
  if (slot >= 0) return slot;
  return slot = walk(r + 1, c, R, C, seen) + walk(r, c + 1, R, C, seen);
}
int main() {
  int seen[12];
  fill(seen, seen + 12, -1);
  cout << walk(0, 0, 3, 4, seen);
}

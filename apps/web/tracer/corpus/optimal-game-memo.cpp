// expect: dp
#include <bits/stdc++.h>
using namespace std;
int v[] = {5, 3, 7, 10}, seen[4][4];
int play(int l, int r) {
  if (l > r) return 0;
  int& got = seen[l][r];
  if (got) return got;
  return got = max(v[l] - play(l + 1, r), v[r] - play(l, r - 1));
}
int main() { cout << play(0, 3); }

// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> yard = {"...", ".#.", "..."};
  long ways[4][4] = {};
  ways[0][1] = 1;
  for (int r = 1; r <= 3; r++)
    for (int c = 1; c <= 3; c++)
      if (yard[r - 1][c - 1] == '.') ways[r][c] = ways[r - 1][c] + ways[r][c - 1];
  cout << ways[3][3];
}

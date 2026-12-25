// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<char>> b(4, vector<char>(4, '.'));
  for (int r = 0; r < 4; r++)
    for (int c = 0; c < 4; c++)
      if ((r + c) % 2) b[r][c] = '#';
  for (auto& row : b) { for (char x : row) cout << x; cout << "\n"; }
}

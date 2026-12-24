// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> b(3, "...");
  int moves[][2] = {{0, 0}, {1, 1}, {0, 1}, {2, 2}, {0, 2}};
  char who = 'X';
  for (auto& m : moves) {
    b[m[0]][m[1]] = who;
    bool win = false;
    for (int i = 0; i < 3; i++) {
      win |= b[i][0] == who && b[i][1] == who && b[i][2] == who;
      win |= b[0][i] == who && b[1][i] == who && b[2][i] == who;
    }
    if (win) { cout << who << " wins"; break; }
    who = who == 'X' ? 'O' : 'X';
  }
}

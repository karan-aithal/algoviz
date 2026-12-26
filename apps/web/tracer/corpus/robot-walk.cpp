// expect: 
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  int x = 0, y = 0, dir = 0;
  int dx[] = {0, 1, 0, -1}, dy[] = {1, 0, -1, 0};
  for (char c : string("GGRGGLGRG")) {
    if (c == 'G') { x += dx[dir]; y += dy[dir]; }
    else if (c == 'R') dir = (dir + 1) % 4;
    else dir = (dir + 3) % 4;
  }
  cout << x << "," << y;
}

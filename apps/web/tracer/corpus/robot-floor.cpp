// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Spot { int x, y, moves; };
int main() {
  const char* room[] = {"S..x", ".x..", "...G"};
  bool been[3][4] = {};
  Spot line[12]; int head = 0, tail = 0;
  line[tail++] = {0, 0, 0}; been[0][0] = true;
  while (head != tail) {
    Spot s = line[head++];
    if (room[s.y][s.x] == 'G') { cout << s.moves; break; }
    static const int step[4][2] = {{1, 0}, {0, 1}, {-1, 0}, {0, -1}};
    for (auto& d : step) {
      int x = s.x + d[0], y = s.y + d[1];
      if (x >= 0 && x < 4 && y >= 0 && y < 3 && room[y][x] != 'x' && !been[y][x]) {
        been[y][x] = true;
        line[tail++] = {x, y, s.moves + 1};
      }
    }
  }
}

// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, int> jump = {{3, 11}, {6, 2}, {9, 18}, {17, 4}};
  int last = 20;
  vector<int> rolls(last + 1, -1);
  queue<int> at;
  at.push(1);
  rolls[1] = 0;
  while (!at.empty()) {
    int here = at.front();
    at.pop();
    for (int d = 1; d <= 6 && here + d <= last; d++) {
      int to = here + d;
      if (jump.count(to)) to = jump[to];
      if (rolls[to] < 0) {
        rolls[to] = rolls[here] + 1;
        at.push(to);
      }
    }
  }
  cout << rolls[last];
}

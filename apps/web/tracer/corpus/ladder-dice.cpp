// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, int> move = {{3, 11}, {6, 17}, {14, 4}, {19, 8}};
  vector<int> throws(21, -1);
  deque<int> todo{1};
  throws[1] = 0;
  while (todo.size() && throws[20] < 0) {
    int at = todo.front(); todo.pop_front();
    for (int roll = 1; roll <= 6 && at + roll <= 20; roll++) {
      int to = at + roll;
      if (move.count(to)) to = move[to];
      if (throws[to] == -1) { throws[to] = throws[at] + 1; todo.push_back(to); }
    }
  }
  cout << throws[20];
}

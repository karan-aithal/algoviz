// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  int start = 2, goal = 11;
  unordered_map<int, int> steps;
  deque<int> d;
  d.push_back(start);
  steps[start] = 0;
  while (d.size()) {
    int x = d.front();
    d.pop_front();
    if (x == goal) break;
    for (int y : {x * 2, x - 1, x + 1}) {
      if (y < 0 || y > 30 || steps.count(y)) continue;
      steps[y] = steps[x] + 1;
      d.push_back(y);
    }
  }
  cout << steps[goal];
}

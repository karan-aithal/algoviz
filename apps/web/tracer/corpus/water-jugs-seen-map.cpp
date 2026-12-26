// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<int, int> steps{{2, 0}};
  deque<int> line{2};
  int goal = 11;
  while (line.size() && !steps.count(goal)) {
    int x = line.front();
    line.pop_front();
    for (int y : {x * 2, x - 1, x + 3}) {
      if (y < 0 || y > 30 || steps.count(y)) continue;
      steps[y] = steps[x] + 1;
      line.push_back(y);
    }
  }
  cout << steps[goal];
}

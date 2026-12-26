// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  int from = 2, to = 11;
  unordered_map<int, int> prev{{from, from}};
  queue<int> q;
  q.push(from);
  while (!q.empty() && !prev.count(to)) {
    int x = q.front(); q.pop();
    for (int y : {x * 2, x - 1})
      if (y > 0 && y < 50 && !prev.count(y)) prev[y] = x, q.push(y);
  }
  int steps = 0;
  for (int x = to; x != from; x = prev[x]) steps++;
  cout << steps;
}

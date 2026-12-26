// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int hops(const map<string, set<string>>& lines, string from, string to) {
  map<string, int> steps = {{from, 0}};
  queue<string> q({from});
  for (; !q.empty(); q.pop()) {
    const string& here = q.front();
    if (here == to) return steps[here];
    for (auto& s : lines.at(here))
      if (steps.emplace(s, steps[here] + 1).second) q.push(s);
  }
  return -1;
}
int main() {
  map<string, set<string>> m = {{"A", {"B", "C"}}, {"B", {"A", "D"}}, {"C", {"A", "D"}}, {"D", {"B", "C", "E"}}, {"E", {"D"}}};
  cout << hops(m, "A", "E");
}

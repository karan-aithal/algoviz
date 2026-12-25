// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
struct Task { string name; vector<int> then; int waits = 0; };
int main() {
  vector<Task> t = {{"cook", {2}}, {"shop", {0, 3}}, {"eat", {4}}, {"set table", {2}}, {"wash", {}}};
  for (auto& x : t) for (int n : x.then) t[n].waits++;
  deque<int> free;
  for (int i = 0; i < 5; i++) if (!t[i].waits) free.push_back(i);
  while (free.size()) {
    int i = free.front();
    free.pop_front();
    cout << t[i].name << "; ";
    for (int n : t[i].then) if (--t[n].waits == 0) free.push_back(n);
  }
}

// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
struct Job { string name; int blockers = 0; vector<int> frees; };
int main() {
  vector<Job> j = {{"dig"}, {"pour"}, {"wall"}, {"wire"}, {"roof"}};
  auto after = [&](int a, int b) { j[a].frees.push_back(b); j[b].blockers++; };
  after(0, 1); after(1, 2); after(2, 3); after(2, 4); after(3, 4);
  vector<int> go;
  for (int i = 0; i < 5; i++) if (!j[i].blockers) go.push_back(i);
  while (!go.empty()) {
    int i = go.back(); go.pop_back();
    cout << j[i].name << ' ';
    for (int f : j[i].frees) if (!--j[f].blockers) go.push_back(f);
  }
}

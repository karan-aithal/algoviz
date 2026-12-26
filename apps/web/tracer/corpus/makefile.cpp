// expect: topological-sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
map<string, vector<string>> needs = {{"app", {"ui", "core"}}, {"ui", {"core", "gfx"}}, {"core", {"base"}}, {"gfx", {"base"}}, {"base", {}}};
map<string, int> mark;
vector<string> built;
void make(const string& t) {
  if (mark[t] == 2) return;
  if (mark[t] == 1) throw runtime_error("cycle");
  mark[t] = 1;
  for (auto& d : needs[t]) make(d);
  mark[t] = 2;
  built.push_back(t);
}
int main() {
  for (auto& [t, d] : needs) make(t);
  for (auto& b : built) cout << b << ' ';
}

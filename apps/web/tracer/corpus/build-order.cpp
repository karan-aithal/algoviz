// expect: topological-sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
map<string, vector<string>> needs = {{"app", {"lib", "ui"}}, {"ui", {"core"}}, {"lib", {"core"}}, {"core", {}}};
set<string> built;
vector<string> plan;
void build(const string& t) {
  if (!built.insert(t).second) return;
  for (auto& n : needs[t]) build(n);
  plan.push_back(t);
}
int main() {
  for (auto& [t, _] : needs) build(t);
  for (auto& t : plan) cout << t << " ";
}

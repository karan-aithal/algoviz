// expect: dfs
// allow: hash-lookup,backtracking,topological-sort
#include <bits/stdc++.h>
using namespace std;
map<string, vector<string>> uses = {{"app", {"ui", "db"}}, {"ui", {"css", "util"}}, {"db", {"util"}}, {"util", {}}, {"css", {}}};
set<string> done;
void load(const string& file) {
  if (done.contains(file)) return;
  done.insert(file);
  for (const auto& next : uses.at(file)) load(next);
  cout << file << " ";
}
int main() { load("app"); }

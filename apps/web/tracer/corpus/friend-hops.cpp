// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  unordered_map<string, vector<string>> knows = {
    {"ann", {"bob", "cy"}}, {"bob", {"ann", "di"}}, {"cy", {"ann"}}, {"di", {"bob", "ed"}}, {"ed", {"di"}}};
  unordered_map<string, int> hops = {{"ann", 0}};
  queue<string> q({"ann"});
  while (!q.empty()) {
    string who = q.front();
    q.pop();
    for (auto& f : knows[who]) {
      if (hops.contains(f)) continue;
      hops[f] = hops[who] + 1;
      q.push(f);
    }
  }
  cout << hops["ed"];
}

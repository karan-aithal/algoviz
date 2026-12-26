// expect: dfs
// allow: backtracking,hash-lookup
#include <bits/stdc++.h>
using namespace std;
map<string, vector<string>> cave;
int walk(const string& at, set<string> small) {
  if (at == "end") return 1;
  if (islower(at[0])) { if (small.count(at)) return 0; small.insert(at); }
  int ways = 0;
  for (auto& to : cave[at]) if (to != "start") ways += walk(to, small);
  return ways;
}
int main() {
  for (auto [a, b] : {pair<string, string>{"start", "A"}, {"start", "b"}, {"A", "c"}, {"A", "b"}, {"b", "d"}, {"A", "end"}, {"b", "end"}}) {
    cave[a].push_back(b);
    cave[b].push_back(a);
  }
  cout << walk("start", {});
}

// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, vector<string>> pals = {{"a", {"b", "c"}}, {"b", {"d"}}, {"c", {"d", "e"}}, {"d", {"f"}}, {"e", {}}, {"f", {}}};
  set<string> know = {"a"};
  vector<string> fresh = {"a"};
  int round = 0;
  while (!fresh.empty()) {
    vector<string> next;
    for (auto& p : fresh) for (auto& q : pals[p]) if (know.insert(q).second) next.push_back(q);
    if (!next.empty()) round++;
    fresh = move(next);
  }
  cout << round;
}

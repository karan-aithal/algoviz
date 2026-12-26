// expect: stable-matching
// allow: bipartite-matching,hash-lookup
#include <bits/stdc++.h>
using namespace std;
map<string, vector<string>> wants = {{"ann", {"city", "mercy", "lake", "hill"}}, {"bob", {"city", "mercy", "hill"}}, {"cat", {"mercy", "city", "lake", "hill"}}, {"dan", {"mercy", "lake", "city", "hill"}}};
map<string, map<string, int>> rankOf = {{"city", {{"ann", 2}, {"bob", 1}, {"cat", 3}, {"dan", 4}}}, {"mercy", {{"ann", 1}, {"bob", 3}, {"cat", 2}, {"dan", 4}}}, {"lake", {{"dan", 1}, {"cat", 2}, {"ann", 3}, {"bob", 4}}}, {"hill", {{"ann", 1}, {"bob", 2}, {"cat", 3}, {"dan", 4}}}};
int main() {
  map<string, string> taken;
  map<string, int> tries;
  vector<string> open = {"ann", "bob", "cat", "dan"};
  while (open.size()) {
    string who = open.back();
    open.pop_back();
    string place = wants[who][tries[who]++];
    if (!taken.count(place)) taken[place] = who;
    else if (rankOf[place][who] < rankOf[place][taken[place]]) { open.push_back(taken[place]); taken[place] = who; }
    else open.push_back(who);
  }
  for (auto& [p, w] : taken) cout << p << ":" << w << " ";
}

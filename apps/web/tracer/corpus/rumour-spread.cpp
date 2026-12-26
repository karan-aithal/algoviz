// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, vector<string>> knows = {{"amy", {"ben", "cal"}}, {"ben", {"dee"}}, {"cal", {"dee", "eli"}}, {"dee", {"fay"}}, {"eli", {}}, {"fay", {}}};
  set<string> heard = {"amy"};
  list<string> line = {"amy"};
  while (!line.empty()) {
    string who = line.front();
    line.pop_front();
    cout << who << " ";
    for (const string& other : knows[who])
      if (heard.insert(other).second) line.push_back(other);
  }
}

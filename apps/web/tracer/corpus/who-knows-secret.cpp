// expect: dfs
#include <bits/stdc++.h>
using namespace std;
class Network {
  map<string, vector<string>> tells;
  set<string> told;
  void spread(const string& who) {
    if (!told.insert(who).second) return;
    for (const string& next : tells[who]) spread(next);
  }
public:
  void add(string a, string b) { tells[a].push_back(b); }
  size_t reach(string who) { told.clear(); spread(who); return told.size(); }
};
int main() {
  Network n;
  n.add("mia", "leo"); n.add("leo", "zoe"); n.add("zoe", "mia"); n.add("mia", "sam"); n.add("tim", "mia");
  cout << n.reach("mia") << n.reach("tim");
}

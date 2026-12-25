// expect: hash-lookup
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> words = {"eat", "tea", "tan", "ate", "nat", "bat"};
  unordered_map<string, vector<string>> groups;
  for (const string& w : words) {
    string key = w;
    sort(key.begin(), key.end());
    groups[key].push_back(w);
  }
  cout << groups.size() << " groups, tea has " << groups["aet"].size();
}

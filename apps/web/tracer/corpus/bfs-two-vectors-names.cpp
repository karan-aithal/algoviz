// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, vector<string>> friends = {{"ann", {"bob", "cy"}}, {"bob", {"dee"}}, {"cy", {"dee", "ed"}}, {"dee", {"flo"}}, {"ed", {}}, {"flo", {}}};
  vector<string> level = {"ann"};
  set<string> known(level.begin(), level.end());
  int far = 0;
  while (!level.empty()) {
    vector<string> next;
    for (auto& who : level)
      for (auto& f : friends[who])
        if (known.insert(f).second) next.push_back(f);
    if (!next.empty()) far++;
    level = next;
  }
  cout << far;
}

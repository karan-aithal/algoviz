// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, int> missing = {{"math", 0}, {"physics", 1}, {"code", 0}, {"robots", 2}, {"ai", 2}};
  multimap<string, string> opens = {{"math", "physics"}, {"physics", "robots"}, {"code", "robots"}, {"math", "ai"}, {"code", "ai"}};
  int term = 0;
  while (!missing.empty()) {
    vector<string> now;
    for (auto& [c, m] : missing) if (!m) now.push_back(c);
    if (now.empty()) break;
    cout << ++term << ": ";
    for (auto& c : now) {
      cout << c << ' ';
      missing.erase(c);
      auto [a, b] = opens.equal_range(c);
      for (; a != b; ++a) missing[a->second]--;
    }
  }
}

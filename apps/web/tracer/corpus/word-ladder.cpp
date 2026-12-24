// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  unordered_set<string> dict = {"hot", "dot", "dog", "lot", "log", "cog"};
  string from = "hit", to = "cog";
  queue<pair<string, int>> todo;
  todo.push({from, 1});
  while (!todo.empty()) {
    auto [w, d] = todo.front();
    todo.pop();
    if (w == to) {
      cout << d;
      return 0;
    }
    for (int i = 0; i < w.size(); i++) {
      string t = w;
      for (char c = 'a'; c <= 'z'; c++) {
        t[i] = c;
        if (dict.count(t)) {
          todo.push({t, d + 1});
          dict.erase(t);
        }
      }
    }
  }
  cout << 0;
}

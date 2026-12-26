// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, vector<pair<string, double>>> rates;
  auto add = [&](string a, string b, double v) { rates[a].push_back({b, v}); rates[b].push_back({a, 1 / v}); };
  add("a", "b", 2); add("b", "c", 3); add("c", "d", 4); add("x", "y", 5);
  queue<pair<string, double>> todo;
  set<string> known = {"a"};
  todo.push({"a", 1.0});
  while (!todo.empty()) {
    auto [name, value] = todo.front();
    todo.pop();
    if (name == "d") { cout << value; break; }
    for (auto& [other, rate] : rates[name])
      if (known.insert(other).second) todo.push({other, value * rate});
  }
}

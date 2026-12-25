// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<char, set<char>> after = {{'w', {'e'}}, {'e', {'r'}}, {'t', {'f'}}, {'r', {'t'}}, {'f', {}}};
  map<char, int> before;
  for (auto& [c, s] : after) { before[c]; for (char d : s) before[d]++; }
  queue<char> ready;
  for (auto [c, n] : before) if (!n) ready.push(c);
  string out;
  while (!ready.empty()) {
    char c = ready.front();
    ready.pop();
    out += c;
    for (char d : after[c]) if (--before[d] == 0) ready.push(d);
  }
  cout << out;
}

// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> m = {"S.#", "..#", "#.E"};
  stack<array<int, 2>> todo;
  todo.push({0, 0});
  bool out = false;
  while (!todo.empty() && !out) {
    auto [r, c] = todo.top();
    todo.pop();
    if (r < 0 || c < 0 || r > 2 || c > 2 || m[r][c] == '#' || m[r][c] == 'x') continue;
    out = m[r][c] == 'E';
    m[r][c] = 'x';
    todo.push({r + 1, c}); todo.push({r - 1, c}); todo.push({r, c + 1}); todo.push({r, c - 1});
  }
  cout << out;
}

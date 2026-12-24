// expect: dfs
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> next = {{1, 2}, {3}, {3, 4}, {5}, {5}, {}};
  vector<bool> done(6, false);
  stack<int> todo;
  todo.push(0);
  while (!todo.empty()) {
    int at = todo.top();
    todo.pop();
    if (done[at]) continue;
    done[at] = true;
    cout << at << " ";
    for (int to : next[at])
      if (!done[to]) todo.push(to);
  }
}

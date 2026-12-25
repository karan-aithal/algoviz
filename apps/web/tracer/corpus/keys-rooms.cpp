// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> rooms = {{1, 3}, {2}, {0}, {4}, {}, {2}};
  vector<int> todo = {0};
  set<int> open = {0};
  while (!todo.empty()) {
    int room = todo.back();
    todo.pop_back();
    for (int key : rooms[room])
      if (open.insert(key).second) todo.push_back(key);
  }
  cout << (open.size() == rooms.size() ? "all" : "not all");
}

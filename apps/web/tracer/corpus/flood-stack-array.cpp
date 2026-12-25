// expect: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> g = {"..#.", ".##.", "...."};
  vector<pair<int,int>> todo = {{0, 0}};
  g[0][0] = 'o';
  int size = 0;
  while (todo.size()) {
    auto [r, c] = todo.back();
    todo.pop_back();
    size++;
    int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
    for (int k = 0; k < 4; k++) {
      int y = r + dr[k], x = c + dc[k];
      if (y < 0 || x < 0 || y == 3 || x == 4 || g[y][x] != '.') continue;
      g[y][x] = 'o';
      todo.push_back({y, x});
    }
  }
  cout << size;
}

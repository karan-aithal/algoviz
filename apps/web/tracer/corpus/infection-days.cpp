// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> bed = {{2, 1, 1}, {1, 1, 0}, {0, 1, 1}};
  deque<array<int, 3>> sick;
  for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) if (bed[i][j] == 2) sick.push_back({i, j, 0});
  int last = 0;
  while (!sick.empty()) {
    auto [i, j, day] = sick.front();
    sick.pop_front();
    last = day;
    for (auto [a, b] : {pair{i + 1, j}, pair{i - 1, j}, pair{i, j + 1}, pair{i, j - 1}})
      if (a >= 0 && b >= 0 && a < 3 && b < 3 && bed[a][b] == 1) { bed[a][b] = 2; sick.push_back({a, b, day + 1}); }
  }
  cout << last;
}

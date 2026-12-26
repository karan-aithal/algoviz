// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> g = {"..#.", "....", "#.#.", "...."};
  int R = g.size(), C = g[0].size();
  vector<int> frontier = {0};
  g[0][0] = '~';
  int minutes = -1;
  while (frontier.size()) {
    minutes++;
    vector<int> fresh;
    for (int cell : frontier) {
      int r = cell / C, c = cell % C;
      for (int k = 0; k < 4; k++) {
        int nr = r + (k == 0) - (k == 1), nc = c + (k == 2) - (k == 3);
        if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] != '.') continue;
        g[nr][nc] = '~';
        fresh.push_back(nr * C + nc);
      }
    }
    frontier.swap(fresh);
  }
  cout << minutes;
}

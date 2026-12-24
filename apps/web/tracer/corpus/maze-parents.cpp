// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct P { int r, c; };
int main() {
  vector<string> m = {"S.#.", "..#.", "#...", "..#E"};
  vector<vector<P>> from(4, vector<P>(4, {-1, -1}));
  queue<P> q;
  q.push({0, 0});
  from[0][0] = {0, 0};
  while (!q.empty()) {
    P p = q.front(); q.pop();
    if (m[p.r][p.c] == 'E') break;
    static const int D[4][2] = {{0,1},{1,0},{0,-1},{-1,0}};
    for (auto& d : D) {
      P n{p.r + d[0], p.c + d[1]};
      if (n.r < 0 || n.c < 0 || n.r > 3 || n.c > 3) continue;
      if (m[n.r][n.c] == '#' || from[n.r][n.c].r != -1) continue;
      from[n.r][n.c] = p;
      q.push(n);
    }
  }
  int len = 0;
  P p{3, 3};
  while (p.r || p.c) { p = from[p.r][p.c]; len++; }
  cout << len;
}

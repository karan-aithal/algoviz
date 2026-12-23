// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
  int g[5][5] = {{0,4,1,0,0},{4,0,2,1,0},{1,2,0,5,0},{0,1,5,0,3},{0,0,0,3,0}};
  int cost[5];
  bool done[5];
  for (int i = 0; i < 5; i++) {
    cost[i] = 1e9;
    done[i] = false;
  }
  cost[0] = 0;
  for (int round = 0; round < 5; round++) {
    int u = -1;
    for (int i = 0; i < 5; i++)
      if (!done[i] && (u == -1 || cost[i] < cost[u])) u = i;
    done[u] = true;
    for (int v = 0; v < 5; v++)
      if (g[u][v] && cost[u] + g[u][v] < cost[v])
        cost[v] = cost[u] + g[u][v];
  }
  cout << cost[4];
}

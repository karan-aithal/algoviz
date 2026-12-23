// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
  int g[5][5] = {{0,4,1,0,0},{4,0,2,1,0},{1,2,0,5,0},{0,1,5,0,3},{0,0,0,3,0}};
  vector<int> key(5, INT_MAX);
  vector<bool> in(5, false);
  key[0] = 0;
  int sum = 0;
  for (int round = 0; round < 5; round++) {
    int u = -1;
    for (int i = 0; i < 5; i++)
      if (!in[i] && (u == -1 || key[i] < key[u])) u = i;
    in[u] = true;
    sum += key[u];
    for (int v = 0; v < 5; v++)
      if (g[u][v] && !in[v] && g[u][v] < key[v])
        key[v] = g[u][v];
  }
  cout << sum;
}

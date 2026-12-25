// expect: prim
#include <bits/stdc++.h>
using namespace std;
#define V 5
int minKey(int key[], bool inMst[]) {
  int best = INT_MAX, at = -1;
  for (int v = 0; v < V; v++)
    if (!inMst[v] && key[v] < best) best = key[v], at = v;
  return at;
}
int main() {
  int graph[V][V] = {{0, 2, 0, 6, 0}, {2, 0, 3, 8, 5}, {0, 3, 0, 0, 7}, {6, 8, 0, 0, 9}, {0, 5, 7, 9, 0}};
  int parent[V], key[V];
  bool inMst[V];
  for (int i = 0; i < V; i++) key[i] = INT_MAX, inMst[i] = false;
  key[0] = 0;
  parent[0] = -1;
  for (int count = 0; count < V - 1; count++) {
    int u = minKey(key, inMst);
    inMst[u] = true;
    for (int v = 0; v < V; v++)
      if (graph[u][v] && !inMst[v] && graph[u][v] < key[v]) parent[v] = u, key[v] = graph[u][v];
  }
  for (int i = 1; i < V; i++) cout << parent[i] << "-" << i << " ";
}

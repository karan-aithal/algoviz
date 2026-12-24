// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
int g[5][5] = {{0,4,1,0,0},{4,0,2,1,0},{1,2,0,5,0},{0,1,5,0,3},{0,0,0,3,0}};
vector<int> dist(5, 1e9);
dist[0] = 0;
vector<bool> done(5,false);
for (int r = 0; r < 5; r++) {
int u = -1;
int best = 1e9;
for (int i = 0; i < 5; i++)
if (!done[i] && dist[i] < best) {
best = dist[i];
u = i;
}
done[u] = true;
for (int v = 0; v < 5; v++) {
if (g[u][v] && best + g[u][v] < dist[v]) {
dist[v] = best + g[u][v];
}
}
}
for (int x : dist) cout << x << ' ';
}

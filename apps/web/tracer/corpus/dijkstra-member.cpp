// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
class Graph {
vector<vector<pair<int,int>>> adj;
vector<int> best;
void improve(int v, int c) {
if (c < best[v]) {
best[v] = c;
}
}
public:
Graph(int n) : adj(n), best(n, 1e9) {}
void edge(int a, int b, int w) {
adj[a].push_back({b, w});
adj[b].push_back({a, w});
}
void run(int s) {
int n = adj.size();
vector<bool> done(n, false);
best[s] = 0;
for (int r = 0; r < n; r++) {
int u = -1;
for (int i = 0; i < n; i++)
if (!done[i] && (u == -1 || best[i] < best[u])) u = i;
done[u] = true;
for (auto& [v, w] : adj[u]) {
improve(v, best[u] + w);
}
}
for (int b : best) cout << b << ' ';
}
};
int main() {
Graph g(5);
g.edge(0,1,4);
g.edge(0,2,1);
g.edge(2,1,2);
g.edge(1,3,1);
g.edge(2,3,5);
g.edge(3,4,3);
g.run(0);
}

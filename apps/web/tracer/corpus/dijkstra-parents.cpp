// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
vector<int> dist(5, 1e9);
dist[0] = 0;
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;
vector<int> parent(5, -1);
pq.emplace(0,0);
while (!pq.empty()) {
auto cur = pq.top();
pq.pop();
auto [d, u] = cur;
if (d != dist[u]) continue;
for (auto [v, w] : g[u]) {
if (dist[v] > d + w) {
dist[v] = d + w;
parent[v] = u;
pq.emplace(dist[v], v);
}
}
}
for (int x : dist) cout << x << ' ';
}

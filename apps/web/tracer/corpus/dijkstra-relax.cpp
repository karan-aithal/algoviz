// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
bool relax(int& a, int b) {
if (b < a) {
a = b;
return true;
}
return false;
}
int main() {
vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
vector<int> dist(5, 1e9);
dist[0] = 0;
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;
pq.push({0,0});
while (!pq.empty()) {
int u = pq.top().second;
pq.pop();
for (auto& [v, w] : g[u]) {
if (relax(dist[v], dist[u] + w)) pq.push({dist[v], v});
}
}
for (int x : dist) cout << x << ' ';
}

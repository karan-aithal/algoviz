// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
vector<int> dist(5, 1e9);
dist[0] = 0;
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;
pq.push({0,0});
while (!pq.empty()) {
pair<int,int> top = pq.top();
pq.pop();
int u = top.second;
int du = dist[u];
if (top.first > du) continue;
for (auto& e : g[u]) {
int v = e.first;
int w = e.second;
int nd{du + w};
if (nd < dist[v]) {
dist[v] = nd;
pq.push(make_pair(nd, v));
}
}
}
for (int x : dist) cout << x << ' ';
}

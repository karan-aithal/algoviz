// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<int>> adj[5];
int e[6][3] = {{0,1,4},{0,2,1},{2,1,2},{1,3,1},{2,3,5},{3,4,3}};
for (auto& x : e) {
adj[x[0]].push_back({x[1], x[2]});
adj[x[1]].push_back({x[0], x[2]});
}
priority_queue<pair<int,pair<int,int>>, vector<pair<int,pair<int,int>>>, greater<pair<int,pair<int,int>>>> pq;
vector<bool> vis(5, false);
vector<pair<int,int>> mst;
pq.push({0, {0, -1}});
while (!pq.empty()) {
auto top = pq.top();
pq.pop();
int w = top.first;
int u = top.second.first;
int parent = top.second.second;
if (vis[u]) continue;
vis[u] = true;
if (parent != -1) mst.push_back({parent, u});
for (auto& x : adj[u]) {
if (!vis[x[0]]) pq.push({x[1], {x[0], u}});
}
}
cout << mst.size();
}

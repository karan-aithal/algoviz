// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
vector<int> dist(5, 1e9);
dist[0] = 0;
set<pair<int,int>> st;
st.insert({0,0});
while (!st.empty()) {
auto it = *(st.begin());
int node = it.second;
int dis = it.first;
st.erase(it);
for (auto it : g[node]) {
int v = it.first;
int wt = it.second;
if (dis + wt < dist[v]) {
if (dist[v] != 1e9) st.erase({dist[v], v});
dist[v] = dis + wt;
st.insert({dist[v], v});
}
}
}
for (int x : dist) cout << x << ' ';
}

// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
vector<int> dist(5, 1e9);
dist[0] = 0;
vector<bool> vis(5,false);
set<pair<int,int>> st;
st.insert({0,0});
while (!st.empty()) {
auto [d, u] = *st.begin();
st.erase(st.begin());
vis[u] = true;
for (auto [v, wt] : g[u]) {
if (!vis[v] && d + wt < dist[v]) {
st.erase({dist[v], v});
dist[v] = d + wt;
st.insert({dist[v], v});
}
}
}
for (int x : dist) cout << x << ' ';
}

// expect:
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<int>> adj[5];
int e[6][3] = {{0,1,4},{0,2,1},{2,1,2},{1,3,1},{2,3,5},{3,4,3}};
for (auto& x : e) {
adj[x[0]].push_back({x[1], x[2]});
adj[x[1]].push_back({x[0], x[2]});
}
vector<int> cap(5, 1e9);
vector<bool> done(5, false);
cap[0] = 0;
for (int r = 0; r < 5; r++) {
int u = -1;
for (int i = 0; i < 5; i++)
if (!done[i] && (u == -1 || cap[i] < cap[u])) u = i;
done[u] = true;
for (auto& x : adj[u]) {
int c = max(cap[u], x[1]);
if (c < cap[x[0]]) cap[x[0]] = c;
}
}
cout << cap[4];
}

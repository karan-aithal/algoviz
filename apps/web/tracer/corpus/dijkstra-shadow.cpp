// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<int>> adj[5];
int e[6][3] = {{0,1,4},{0,2,1},{2,1,2},{1,3,1},{2,3,5},{3,4,3}};
for (auto& x : e) {
adj[x[0]].push_back({x[1], x[2]});
adj[x[1]].push_back({x[0], x[2]});
}
priority_queue<vector<int>, vector<vector<int>>, greater<vector<int>>> pq;
vector<int> time(5, INT_MAX);
time[0] = 0;
pq.push({0, 0});
while (!pq.empty()) {
auto it = pq.top();
pq.pop();
int t = it[0], x = it[1];
if (t > time[x]) continue;
for (auto it : adj[x]) {
int to = it[0], w = it[1];
int arrive = w + t;
if (arrive < time[to]) {
time[to] = arrive;
pq.push({arrive, to});
}
}
}
cout << *max_element(time.begin(), time.end());
}

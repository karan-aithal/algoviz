// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
struct Node { int id; int cost; bool operator>(const Node& o) const { return cost > o.cost; } };
int main() {
vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
vector<int> dist(5, 1e9);
dist[0] = 0;
vector<bool> seen(5,false);
priority_queue<Node, vector<Node>, greater<Node>> pq;
pq.push({0,0});
while (!pq.empty()) {
Node cur = pq.top();
pq.pop();
if (seen[cur.id]) continue;
seen[cur.id] = true;
for (auto& e : g[cur.id]) {
int total = cur.cost;
total += e.second;
if (total < dist[e.first]) {
dist[e.first] = total;
pq.push({e.first, total});
}
}
}
for (int x : dist) cout << x << ' ';
}

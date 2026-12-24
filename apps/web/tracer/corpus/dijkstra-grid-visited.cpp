// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<int>> g = {{1,3,1},{1,5,1},{4,2,1}};
vector<vector<int>> dist(3, vector<int>(3, INT_MAX));
vector<vector<bool>> seen(3, vector<bool>(3, false));
priority_queue<pair<int,pair<int,int>>, vector<pair<int,pair<int,int>>>, greater<pair<int,pair<int,int>>>> pq;
dist[0][0] = g[0][0];
pq.push({dist[0][0], {0, 0}});
int dx[4] = {0,0,1,-1};
int dy[4] = {1,-1,0,0};
while (!pq.empty()) {
auto top = pq.top();
pq.pop();
int x = top.second.first, y = top.second.second;
if (seen[x][y]) continue;
seen[x][y] = true;
for (int k = 0; k < 4; k++) {
int nx = x + dx[k], ny = y + dy[k];
if (nx < 0 || ny < 0 || nx == 3 || ny == 3 || seen[nx][ny]) continue;
if (dist[x][y] + g[nx][ny] < dist[nx][ny]) {
dist[nx][ny] = dist[x][y] + g[nx][ny];
pq.push({dist[nx][ny], {nx, ny}});
}
}
}
cout << dist[2][2];
}

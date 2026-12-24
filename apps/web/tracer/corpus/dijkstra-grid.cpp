// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<int>> grid = {{1,3,1},{1,5,1},{4,2,1}};
vector<vector<int>> dist(3, vector<int>(3, 1e9));
priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<tuple<int,int,int>>> pq;
dist[0][0] = 1;
pq.push({1, 0, 0});
int dr[] = {0,1,0,-1}, dc[] = {1,0,-1,0};
while (!pq.empty()) {
auto [d, r, c] = pq.top();
pq.pop();
if (d > dist[r][c]) continue;
for (int k = 0; k < 4; k++) {
int a = r + dr[k], b = c + dc[k];
if (a < 0 || b < 0 || a > 2 || b > 2) continue;
if (d + grid[a][b] < dist[a][b]) {
dist[a][b] = d + grid[a][b];
pq.push({dist[a][b], a, b});
}
}
}
cout << dist[2][2];
}

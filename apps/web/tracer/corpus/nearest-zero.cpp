// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<int>> m = {{0,1,1},{1,1,1},{1,1,1}};
vector<vector<int>> dist(3, vector<int>(3, 1e9));
queue<pair<int,int>> q;
for (int r = 0; r < 3; r++)
for (int c = 0; c < 3; c++)
if (m[r][c] == 0) {
dist[r][c] = 0;
q.push({r, c});
}
int dr[] = {0,1,0,-1}, dc[] = {1,0,-1,0};
while (!q.empty()) {
auto [r, c] = q.front();
q.pop();
for (int k = 0; k < 4; k++) {
int a = r + dr[k], b = c + dc[k];
if (a < 0 || b < 0 || a > 2 || b > 2) continue;
if (dist[a][b] > dist[r][c] + 1) {
dist[a][b] = dist[r][c] + 1;
q.push({a, b});
}
}
}
cout << dist[2][2];
}

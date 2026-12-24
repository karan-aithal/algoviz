// expect:
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<int>> h = {{1,2,2},{3,8,2},{5,3,5}};
vector<vector<int>> effort(3, vector<int>(3, 1e9));
priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<tuple<int,int,int>>> pq;
effort[0][0] = 0;
pq.push({0, 0, 0});
int dr[] = {0,1,0,-1}, dc[] = {1,0,-1,0};
while (!pq.empty()) {
auto [e, r, c] = pq.top();
pq.pop();
if (e > effort[r][c]) continue;
for (int k = 0; k < 4; k++) {
int a = r + dr[k], b = c + dc[k];
if (a < 0 || b < 0 || a > 2 || b > 2) continue;
int next = max(e, abs(h[a][b] - h[r][c]));
if (next < effort[a][b]) {
effort[a][b] = next;
pq.push({next, a, b});
}
}
}
cout << effort[2][2];
}

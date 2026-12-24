// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
int main() {
int m[3][4] = {{2,9,1,1},{1,1,8,1},{7,1,1,3}};
int best[3][4];
for (int r = 0; r < 3; r++)
for (int c = 0; c < 4; c++) best[r][c] = INT_MAX;
set<pair<int,int>> open;
best[0][0] = m[0][0];
open.insert({m[0][0], 0});
while (!open.empty()) {
int cost = open.begin()->first;
int cell = open.begin()->second;
open.erase(open.begin());
int r = cell / 4, c = cell % 4;
for (auto [dr, dc] : vector<pair<int,int>>{{0,1},{1,0},{0,-1},{-1,0}}) {
int a = r + dr, b = c + dc;
if (a < 0 || b < 0 || a >= 3 || b >= 4) continue;
int next = cost + m[a][b];
if (next < best[a][b]) {
best[a][b] = next;
open.insert({next, a * 4 + b});
}
}
}
cout << best[2][3];
}

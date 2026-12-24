// expect: dfs
// allow: 
#include <bits/stdc++.h>
using namespace std;

int r, c;
vector<string> grid;
bool visited[10][10];

bool isWater(int x, int y) {
    if (x < 0 || x >= r || y < 0 || y >= c) return true;
    return grid[x][y] == ' ';
}

void dfs(int x, int y) {
    visited[x][y] = true;
    int dx[] = {-1, 1, 0, 0};
    int dy[] = {0, 0, -1, 1};
    for (int i = 0; i < 4; ++i) {
        int nx = x + dx[i];
        int ny = y + dy[i];
        if (!isWater(nx, ny) && !visited[nx][ny]) {
            dfs(nx, ny);
        }
    }
}

int main() {
    // Hardcoded small input grid (0 for land 'X', 1 for water ' ')
    r = 3; c = 4;
    string s1 = "X X X";
    string s2 = "X X ";
    string s3 = "   X";
    
    // Note: The problem asks to read nothing from cin, so we manually construct the grid for testing.
    // Let's assume a standard format where ' ' is water and 'X' or '.' is land.
    // We'll define our internal logic: ' ' is water, anything else is land.
    
    vector<string> g;
    g.push_back(s1);
    g.push_back(s2);
    g.push_back(s3);
    grid = g;

    for (int i = 0; i < r; ++i) {
        fill(visited[i], visited[i] + c, false);
    }

    int islands = 0;
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            if (!visited[i][j] && grid[i][j] != ' ') {
                dfs(i, j);
                islands++;
            }
        }
    }

    cout << islands;
    return 0;
}

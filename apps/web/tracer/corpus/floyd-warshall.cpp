// expect: floyd-warshall
// allow: dp
#include <bits/stdc++.h>
using namespace std;

const int INF = 1e9;

int main() {
    int n = 4;
    // Adjacency matrix: -1 indicates no direct edge, otherwise positive weight
    // Nodes 0, 1, 2, 3
    int dist[4][4] = {
        {0, 1, -1, 4},
        {5, 0, -1, -1},
        {-1, -1, 0, 2},
        {-1, -1, -1, 0}
    };

    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] != INF && dist[k][j] != INF && dist[i][j] != INF) {
                    if (dist[i][k] + dist[k][j] < dist[i][j]) {
                        dist[i][j] = dist[i][k] + dist[k][j];
                    }
                }
            }
        }
    }

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (j > 0) cout << " ";
            if (dist[i][j] == INF) cout << "INF";
            else cout << dist[i][j];
        }
        cout << endl;
    }

    return 0;
}

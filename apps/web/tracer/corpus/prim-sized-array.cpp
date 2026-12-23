// expect: prim
// allow: 
#include <bits/stdc++.h>
using namespace std;

const int INF = 1e9;

int main() {
    // Adjacency matrix for 5 nodes. 0 means no edge.
    int adj[5][5] = {
        {0, 1, 2, 3, 4},
        {1, 0, 5, 6, 7},
        {2, 5, 0, 8, 9},
        {3, 6, 8, 0, 10},
        {4, 7, 9, 10, 0}
    };

    int n = 5;
    int key[n];
    bool visited[n];
    int parent[n];

    // Initialize keys to infinity and visited to false
    for (int i = 0; i < n; i++) {
        key[i] = INF;
        visited[i] = false;
        parent[i] = -1;
    }
    key[0] = 0; // Start from node 0

    // Prim's algorithm
    for (int count = 0; count < n; count++) {
        // Find the minimum key vertex not yet visited
        int u = -1;
        for (int i = 0; i < n; i++) {
            if (!visited[i] && (u == -1 || key[i] < key[u])) {
                u = i;
            }
        }

        // If no vertex is reachable, break
        if (u == -1) break;

        // Mark the selected vertex as visited
        visited[u] = true;

        // Update key values of adjacent vertices
        for (int v = 0; v < n; v++) {
            // If v is not visited and there is an edge between u and v
            // and the weight is less than the current key of v
            if (!visited[v] && adj[u][v] != 0 && adj[u][v] < key[v]) {
                key[v] = adj[u][v];
                parent[v] = u;
            }
        }
    }

    // Print the MST in the format:
    // 0, 1
    // 1, 2
    // ...
    // where the first column is the parent of the second column
    for (int i = 1; i < n; i++) {
        cout << parent[i] << ", " << i << endl;
    }

    return 0;
}

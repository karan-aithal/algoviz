// expect: prim
// allow: 
#include <bits/stdc++.h>
using namespace std;

int main() {
    // Adjacency matrix for 5 nodes (1-based indexing for convenience in Prim's)
    // 0 means no direct edge. Weights are int.
    int adj[6][6] = {
        {0, 4, 1, 0, 2},
        {4, 0, 0, 5, 4},
        {1, 0, 0, 3, 8},
        {0, 5, 3, 0, 2},
        {2, 4, 8, 2, 0}
    };

    int n = 5;
    int parent[6] = {0};
    int key[6];
    bool inMST[6];

    // Initialize keys to infinity and all nodes not in MST
    const int INF = 1e9;
    for (int i = 1; i <= n; i++) {
        key[i] = INF;
        inMST[i] = false;
    }
    key[1] = 0; // Start from node 1

    vector<pair<int, int>> edges; // To store MST edges {node, weight}

    for (int count = 0; count < n; count++) {
        // Find minimum key vertex not in MST
        int u = -1;
        int minVal = INF;
        for (int i = 1; i <= n; i++) {
            if (!inMST[i] && key[i] < minVal) {
                minVal = key[i];
                u = i;
            }
        }

        // If no reachable vertex is found, break
        if (u == -1) break;

        inMST[u] = true;
        // Add edge to MST if parent exists (excluding start node)
        if (parent[u] != 0) {
            edges.push_back({u, key[u]});
        }

        // Update key values of adjacent vertices
        for (int v = 1; v <= n; v++) {
            if (adj[u][v] != 0 && !inMST[v] && adj[u][v] < key[v]) {
                key[v] = adj[u][v];
                parent[v] = u;
            }
        }
    }

    // Output the result
    cout << "Minimum Spanning Tree Edges:" << endl;
    for (auto& edge : edges) {
        cout << "(" << edge.first << ", " << edge.second << ")" << endl;
    }
    cout << "Total Weight: " << accumulate(edges.begin(), edges.end(), 0, [](int sum, pair<int, int> p) { return sum + p.second; }) << endl;

    return 0;
}

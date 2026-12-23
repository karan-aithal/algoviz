// expect: topological-sort
// allow: bfs, frequency
#include <bits/stdc++.h>
using namespace std;

int main() {
    // Define the graph with 6 nodes (0 to 5) and hardcoded edges
    // Edges: 0->1, 0->2, 1->3, 2->3, 3->4, 3->5
    vector<vector<int>> adj(6);
    adj[0] = {1, 2};
    adj[1] = {3};
    adj[2] = {3};
    adj[3] = {4, 5};
    adj[4] = {};
    adj[5] = {};

    int n = 6;
    vector<int> indegree(n, 0);

    // Calculate indegrees
    for (int u = 0; u < n; ++u) {
        for (int v : adj[u]) {
            indegree[v]++;
        }
    }

    // Initialize queue with nodes having 0 indegree
    queue<int> q;
    for (int i = 0; i < n; ++i) {
        if (indegree[i] == 0) q.push(i);
    }

    vector<int> result;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        result.push_back(u);

        for (int v : adj[u]) {
            indegree[v]--;
            if (indegree[v] == 0) {
                q.push(v);
            }
        }
    }

    // Print the topological sort result
    for (int i = 0; i < n; ++i) {
        cout << result[i] << (i == n - 1 ? "" : " ");
    }
    cout << endl;

    return 0;
}

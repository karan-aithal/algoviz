// expect: dfs
// allow: 
#include <bits/stdc++.h>
using namespace std;

struct AdjacencyList {
    int nodes;
    vector<vector<int>> adj;
    vector<bool> visited;

    AdjacencyList(int n) : nodes(n), adj(n), visited(n, false) {}

    void addEdge(int u, int v) {
        adj[u].push_back(v);
    }

    void dfs(int u) {
        visited[u] = true;
        cout << u << " ";
        for (int v : adj[u]) {
            if (!visited[v]) {
                dfs(v);
            }
        }
    }

    void printOrder() {
        dfs(0);
        cout << endl;
    }
};

int main() {
    AdjacencyList graph(6);
    graph.addEdge(0, 1);
    graph.addEdge(0, 2);
    graph.addEdge(1, 3);
    graph.addEdge(2, 3);
    graph.addEdge(2, 4);
    graph.addEdge(4, 5);
    graph.printOrder();
    return 0;
}

// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;

int shop(int n, int k, vector<string> centers, vector<vector<int>> roads) {
    const int INF = 1e9;
    int MASK = 1 << k;
    vector<int> fish(n, 0);
    for (int i = 0; i < n; i++) {
        stringstream ss(centers[i]);
        int count, x;
        ss >> count;
        while (count--) {
            ss >> x;
            fish[i] |= (1 << (x - 1));
        }
    }
    vector<vector<pair<int, int>>> adj(n);
    for (auto &r : roads) {
        int u = r[0] - 1;
        int v = r[1] - 1;
        int w = r[2];
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    vector<vector<int>> dist(n, vector<int>(MASK, INF));
    priority_queue<
        tuple<int, int, int>,
        vector<tuple<int, int, int>>,
        greater<tuple<int, int, int>>
    > pq;
    int startMask = fish[0];
    dist[0][startMask] = 0;
    pq.push({0, 0, startMask});
    while (!pq.empty()) {
        auto [d, u, mask] = pq.top();
        pq.pop();
        if (d != dist[u][mask])
            continue;
        for (auto [v, w] : adj[u]) {
            int newMask = mask | fish[v];
            int newDist = d + w;
            if (newDist < dist[v][newMask]) {
                dist[v][newMask] = newDist;
                pq.push({newDist, v, newMask});
            }
        }
    }
    int fullMask = MASK - 1;
    int ans = INF;
    for (int i = 0; i < MASK; i++) {
        if (dist[n - 1][i] == INF)
            continue;
        for (int j = 0; j < MASK; j++) {
            if (dist[n - 1][j] == INF)
                continue;
            if ((i | j) == fullMask) {
                ans = min(ans, max(
                    dist[n - 1][i],
                    dist[n - 1][j]
                ));
            }
        }
    }
    return ans;
}

int main() {
  vector<string> centers = {"0", "1 1", "1 2", "1 3", "0"};
  vector<vector<int>> roads = {{1,2,10}, {1,3,10}, {2,4,10}, {3,5,10}, {4,5,10}, {1,5,50}};
  cout << shop(5, 3, centers, roads) << endl;
}

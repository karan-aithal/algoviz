// expect: union-find
// allow: 
#include <bits/stdc++.h>
using namespace std;

// a tiny list of nodes we care about
int n = 6; // total nodes: 0..5
int m = 4; // number of edges we know

// plain arrays for the graph and our magic numbers (parent pointers)
int adj[10][10]; // stores edges as "u -> v"
int p[10];       // parent of each node, or -1 if alone
int r[10];       // rank to keep trees flat (optional but nice)

// find: go up until we hit the root
int find_root(int x) {
    int cur = x;
    while (p[cur] >= 0) {
        cur = p[cur];
    }
    return cur;
}

// union: link two trees together
void make_one(int x, int y) {
    int rx = find_root(x);
    int ry = find_root(y);
    
    // if already same root, nothing to do
    if (rx == ry) return;
    
    // attach smaller rank to larger rank
    if (r[ry] < r[rx]) {
        p[ry] = rx;
        r[rx]++;
    } else if (r[ry] > r[rx]) {
        p[rx] = ry;
        r[ry]++;
    } else {
        p[rx] = ry;
        r[ry]++;
    }
}

// check if two nodes are in same group
bool same_group(int x, int y) {
    return find_root(x) == find_root(y);
}

int main() {
    // hard code small input: 6 nodes, 4 edges connecting them
    // Edge 0-1, 1-2, 2-3, 4-5 (two separate pairs and one chain)
    
    // initialize parents: everyone is their own root initially
    for (int i = 0; i < n; i++) {
        p[i] = -1;
        r[i] = 0;
    }
    
    // define edges manually
    adj[0][1] = 1; 
    adj[1][2] = 1;
    adj[2][3] = 1;
    adj[4][5] = 1;
    
    // process each edge found in our list
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0; // get current edge endpoints
        
        // pick next edge from our hardcoded list based on index i
        if (i == 0) { u = 0; v = 1; }
        else if (i == 1) { u = 1; v = 2; }
        else if (i == 2) { u = 2; v = 3; }
        else if (i == 3) { u = 4; v = 5; }
        
        make_one(u, v);
    }
    
    // count how many separate groups exist
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        // find root of node i
        int root_i = find_root(i);
        
        // if this is the first time we see this specific root, add to count
        if (p[root_i] == -1) {
            cnt++;
        }
    }
    
    // print the answer as a plain number followed by newline
    cout << cnt << endl;
    
    return 0;
}

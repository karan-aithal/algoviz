// expect: dijkstra, every-order
#include <bits/stdc++.h>
using namespace std;
vector<long long> dijkstra(int n, const vector<vector<pair<int, int>>> &con, int s) {
    vector<long long> d(n, -1);
    vector<bool> mark(n);
    priority_queue<pair<long long, int>> q;
    q.push({0, s});
    for (d[s] = 0; !q.empty();) {
        const int x = q.top().second;
        q.pop();
        if (mark[x]) {
            continue;
        }
        mark[x] = true;
        for (const auto& p : con[x]) {
            const int y = p.first;
            const long long may = d[x] + p.second;
            if (d[y] < 0 || d[y] > may) {
                d[y] = may;
                q.push({-may, y});
            }
        }
    }
    return d;  
}

long long solution(int n, const vector<int> &e1, const vector<int> &e2, const vector<int> &w, const vector<int> &delivery) {
    vector<vector<pair<int, int>>> con(n);
    for (int i = 0; i < w.size(); ++i) {
        con[e1[i]].push_back({e2[i], w[i]});
        con[e2[i]].push_back({e1[i], w[i]});   
    }
    unordered_map<int, vector<long long>> d;
    vector<int> all;
    for (int x : delivery) {
        d[x] = dijkstra(n, con, x);
        all.push_back(x);
    }
    sort(all.begin(), all.end());
    long long r = -1;
    do {
        if (d[all[0]][0] < 0 || d[all.back()][0] < 0) {
            continue;
        }
        long long may = d[all[0]][0]+ d[all.back()][0];
        for (int i = 1; may >= 0 && i < all.size(); ++i) {
            if (d[all[i - 1]][all[i]] < 0) {
                may = -1;
            } else {
                may += d[all[i - 1]][all[i]];
            }
        }
        if (may >= 0 && (r < 0 || r > may)) {
            r = may;
        }
        
    } while (next_permutation(all.begin(), all.end()));
    return r;
}

int main() {
    cout << solution(3, {0, 1, 0}, {1, 2, 2}, {10, 20, 50}, {1, 2}) << endl;
    return 0;
}

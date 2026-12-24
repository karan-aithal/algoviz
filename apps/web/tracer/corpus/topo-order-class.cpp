// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
  vector<int> findOrder(int n, vector<pair<int,int>>& pre) {
    vector<int> need(n), order;
    vector<vector<int>> out(n);
    for (auto& [a, b] : pre) {
      out[b].push_back(a);
      need[a]++;
    }
    for (int i = 0; i < n; i++) if (need[i] == 0) order.push_back(i);
    for (int i = 0; i < order.size(); i++) {
      for (int v : out[order[i]]) {
        if (--need[v] == 0) order.push_back(v);
      }
    }
    return order;
  }
};
int main() {
  vector<pair<int,int>> pre = {{1, 0}, {2, 0}, {3, 1}, {3, 2}, {4, 3}};
  Solution s;
  for (int x : s.findOrder(5, pre)) cout << x << " ";
}

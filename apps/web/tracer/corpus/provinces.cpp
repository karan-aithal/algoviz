// expect: dfs
#include <bits/stdc++.h>
using namespace std;
class Solution {
  void go(vector<vector<int>>& c, int i, vector<bool>& vis) {
    vis[i] = true;
    for (int j = 0; j < c.size(); j++)
      if (c[i][j] && !vis[j]) go(c, j, vis);
  }
public:
  int findCircleNum(vector<vector<int>>& c) {
    vector<bool> vis(c.size());
    int n = 0;
    for (int i = 0; i < c.size(); i++) {
      if (!vis[i]) { go(c, i, vis); n++; }
    }
    return n;
  }
};
int main() {
  vector<vector<int>> c = {{1,1,0,0},{1,1,0,0},{0,0,1,1},{0,0,1,1}};
  cout << Solution().findCircleNum(c);
}

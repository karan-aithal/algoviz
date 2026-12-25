// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
  vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> adj(numCourses);
    vector<int> indegree(numCourses);
    for (auto& p : prerequisites) {
      adj[p[1]].push_back(p[0]);
      indegree[p[0]]++;
    }
    vector<int> order;
    for (int i = 0; i < numCourses; i++)
      if (indegree[i] == 0) order.push_back(i);
    for (size_t k = 0; k < order.size(); k++)
      for (int next : adj[order[k]])
        if (--indegree[next] == 0) order.push_back(next);
    if ((int)order.size() != numCourses) return {};
    return order;
  }
};
int main() {
  vector<vector<int>> pre = {{1, 0}, {2, 0}, {3, 1}, {3, 2}, {4, 3}};
  for (int c : Solution().findOrder(5, pre)) cout << c << " ";
}

// expect: k-way-merge
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> lists = {{2, 9, 14}, {1, 10}, {5, 6, 20, 30}};
  typedef pair<int, pair<int, int>> entry;
  priority_queue<entry, vector<entry>, greater<entry>> q;
  for (int i = 0; i < (int)lists.size(); i++) q.push({lists[i][0], {i, 0}});
  while (!q.empty()) {
    entry e = q.top();
    q.pop();
    int which = e.second.first, at = e.second.second;
    cout << e.first << " ";
    if (at + 1 < (int)lists[which].size()) q.push({lists[which][at + 1], {which, at + 1}});
  }
}

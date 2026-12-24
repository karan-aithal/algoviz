// expect: 
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> rows = {{1, 4, 7}, {2, 5, 8}, {3, 6, 9}};
  priority_queue<int, vector<int>, greater<int>> pq;
  for (auto& row : rows)
    for (int v : row)
      pq.push(v);
  vector<int> out;
  while (!pq.empty()) {
    out.push_back(pq.top());
    pq.pop();
  }
  cout << out[0];
}

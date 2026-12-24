// expect: k-way-merge
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> rows = {{1,4,7},{2,5,8},{3,6,9}};
  priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
  for (int i = 0; i < 3; i++) pq.push({rows[i][0], i, 0});
  vector<int> out;
  while (!pq.empty()) {
    auto [value, i, j] = pq.top();
    pq.pop();
    out.push_back(value);
    if (j + 1 < 3) pq.push({rows[i][j + 1], i, j + 1});
  }
  for (int x : out) cout << x << " ";
}

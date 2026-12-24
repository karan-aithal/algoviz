// expect: 
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
  priority_queue<int> pq;
  for (auto& row : m) {
    int sum = 0;
    for (int v : row) {
      cout << v << " ";
      sum += v;
    }
    pq.push(sum);
  }
  cout << "\n" << pq.top();
}

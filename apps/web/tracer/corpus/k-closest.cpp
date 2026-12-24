// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int,int>> pts = {{1, 3}, {-2, 2}, {5, 8}, {0, 1}, {3, 3}, {2, -1}};
  int k = 2;
  priority_queue<pair<int, int>> pq;
  for (int i = 0; i < pts.size(); i++) {
    int d = pts[i].first * pts[i].first + pts[i].second * pts[i].second;
    if (pq.size() < k) {
      pq.push({d, i});
    } else if (d < pq.top().first) {
      pq.pop();
      pq.push({d, i});
    }
  }
  while (!pq.empty()) {
    cout << pts[pq.top().second].first << "," << pts[pq.top().second].second << " ";
    pq.pop();
  }
}

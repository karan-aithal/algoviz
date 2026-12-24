// expect: top-k,frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 1, 1, 2, 2, 3, 4, 4, 4, 4, 5};
  int k = 2;
  unordered_map<int, int> cnt;
  for (int x : a) cnt[x]++;
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
  for (auto& [v, c] : cnt) {
    pq.push({c, v});
    if (pq.size() > k) pq.pop();
  }
  while (!pq.empty()) {
    cout << pq.top().second << " ";
    pq.pop();
  }
}

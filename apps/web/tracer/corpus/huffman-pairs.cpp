// expect: huffman
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> freq = {5, 9, 12, 13, 16, 45};
  vector<int> up(11, -1);
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
  for (int i = 0; i < 6; i++) pq.push({freq[i], i});
  int next = 6;
  while (pq.size() > 1) {
    auto [a, x] = pq.top(); pq.pop();
    auto [b, y] = pq.top(); pq.pop();
    up[x] = up[y] = next;
    pq.push({a + b, next++});
  }
  cout << pq.top().first;
}

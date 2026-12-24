// expect: huffman
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> ropes = {4, 3, 2, 6, 5};
  priority_queue<int, vector<int>, greater<int>> pq(ropes.begin(), ropes.end());
  int cost = 0;
  while (pq.size() > 1) {
    int a = pq.top();
    pq.pop();
    int b = pq.top();
    pq.pop();
    cost += a + b;
    pq.push(a + b);
  }
  cout << cost;
}

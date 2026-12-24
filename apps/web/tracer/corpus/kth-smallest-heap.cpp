// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {7, 10, 4, 3, 20, 15, 8};
  priority_queue<int> pq;
  for (int x : a) {
    pq.push(x);
    if (pq.size() > 3) pq.pop();
  }
  cout << pq.top();
}

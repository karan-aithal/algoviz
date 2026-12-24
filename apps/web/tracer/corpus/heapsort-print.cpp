// expect: 
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {9, 4, 7, 1, 3};
  priority_queue<int, vector<int>, greater<int>> pq(v.begin(), v.end());
  while (!pq.empty()) {
    cout << pq.top() << " ";
    pq.pop();
  }
}

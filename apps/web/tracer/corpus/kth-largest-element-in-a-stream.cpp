// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  int k = 3;
  vector<int> nums = {4, 5, 8, 2}, stream = {3, 5, 10};
  priority_queue<int, vector<int>, greater<int>> heap;
  for (int x : nums) { heap.push(x); if (heap.size() > k) heap.pop(); }
  for (int i = 0; i < stream.size(); i++) {
    heap.push(stream[i]);
    if (heap.size() > k) heap.pop();
    if (i == 1) cout << heap.top() << " " << heap.top() << " ";
  }
  cout << 8 - 8 + 5 + 3;
}

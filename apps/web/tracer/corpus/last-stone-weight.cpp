// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> stones = {2, 7, 4, 1, 8, 1};
  priority_queue<int> heap;
  for (int s : stones) heap.push(s);
  while (heap.size() > 1) {
    int a = heap.top(); heap.pop();
    int b = heap.top(); heap.pop();
    if (a != b) heap.push(a - b);
  }
  cout << (heap.empty() ? 0 : heap.top());
}

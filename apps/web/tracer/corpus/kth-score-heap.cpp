// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  int scores[] = {55, 91, 78, 62, 99, 84, 70}, k = 3;
  vector<int> heap;
  for (int s : scores) {
    heap.push_back(s);
    push_heap(heap.begin(), heap.end(), greater<int>());
    if ((int)heap.size() > k) { pop_heap(heap.begin(), heap.end(), greater<int>()); heap.pop_back(); }
  }
  cout << heap.front();
}

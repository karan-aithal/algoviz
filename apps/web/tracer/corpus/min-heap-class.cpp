// expect: 
#include <bits/stdc++.h>
using namespace std;
class MinHeap {
  vector<int> data;
public:
  void push(int x) {
    data.push_back(x);
    int i = data.size() - 1;
    while (i > 0 && data[(i - 1) / 2] > data[i]) {
      swap(data[i], data[(i - 1) / 2]);
      i = (i - 1) / 2;
    }
  }
  int top() { return data[0]; }
};
int main() {
  MinHeap h;
  for (int x : {9, 4, 7, 1, 8, 2}) h.push(x);
  cout << h.top();
}

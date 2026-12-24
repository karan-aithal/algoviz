// expect: top-k
#include <bits/stdc++.h>
using namespace std;
class KthLargest {
  priority_queue<int, vector<int>, greater<int>> small;
  int k;
public:
  KthLargest(int k, vector<int> a) : k(k) {
    for (int x : a) add(x);
  }
  int add(int x) {
    small.push(x);
    if (small.size() > k) small.pop();
    return small.top();
  }
};
int main() {
  KthLargest t(3, {4, 5, 8, 2});
  for (int x : {3, 5, 10, 9, 4}) cout << t.add(x) << " ";
}

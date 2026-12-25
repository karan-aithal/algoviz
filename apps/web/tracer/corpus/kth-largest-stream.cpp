// expect: top-k
#include <bits/stdc++.h>
using namespace std;
struct Kth {
  size_t k;
  priority_queue<int, vector<int>, greater<int>> h;
  int add(int x) {
    h.push(x);
    if (h.size() > k) h.pop();
    return h.top();
  }
};
int main() {
  Kth t{3, {}};
  for (int x : {4, 5, 8, 2, 3, 5, 10}) cout << t.add(x) << ' ';
}

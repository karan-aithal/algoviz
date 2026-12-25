// expect: two-heaps
#include <bits/stdc++.h>
using namespace std;
int main() {
  priority_queue<int> low;
  priority_queue<int, vector<int>, greater<int>> high;
  for (int x : {5, 15, 1, 3, 8, 7}) {
    if (low.empty() || x <= low.top()) low.push(x);
    else high.push(x);
    if (low.size() > high.size() + 1) { high.push(low.top()); low.pop(); }
    if (high.size() > low.size()) { low.push(high.top()); high.pop(); }
    cout << (low.size() > high.size() ? low.top() : (low.top() + high.top()) / 2.0) << ' ';
  }
}

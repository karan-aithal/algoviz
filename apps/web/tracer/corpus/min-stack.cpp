// expect: 
// allow: monotonic-stack,running-best
#include <bits/stdc++.h>
using namespace std;
int main() {
  stack<int> all, low;
  for (int x : {5, 3, 7, 3, 1, 4}) {
    all.push(x);
    if (low.empty() || x <= low.top()) low.push(x);
  }
  for (int i = 0; i < 3; i++) {
    if (all.top() == low.top()) low.pop();
    all.pop();
  }
  cout << low.top();
}

// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {10, 6, 8, 5, 11, 9};
  stack<int> s;
  vector<int> sees(h.size());
  for (int i = h.size() - 1; i >= 0; --i) {
    while (!s.empty() && s.top() < h[i]) {
      s.pop();
      ++sees[i];
    }
    if (!s.empty()) ++sees[i];
    s.push(h[i]);
  }
  for (int x : sees) cout << x << ' ';
}

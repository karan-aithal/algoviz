// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 2, 1, 6, 0, 5};
  vector<int> parent(6, -1);
  stack<int> s;
  for (int i = 0; i < 6; i++) {
    int last = -1;
    while (s.size() && a[s.top()] < a[i]) { last = s.top(); s.pop(); }
    if (last != -1) parent[last] = i;
    if (!s.empty()) parent[i] = s.top();
    s.push(i);
  }
  for (int p : parent) cout << p << " ";
}

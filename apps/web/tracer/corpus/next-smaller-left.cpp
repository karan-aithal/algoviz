// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {4, 5, 2, 10, 8}, n = 5;
  vector<int> ans;
  stack<int, vector<int>> s;
  for (int i = 0; i < n; i++) {
    while (s.size() && s.top() >= a[i]) s.pop();
    ans.push_back(s.empty() ? -1 : s.top());
    s.push(a[i]);
  }
  for (int x : ans) cout << x << " ";
}

// expect: monotonic-stack
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> all = {1, 3, 4, 2, 6}, ask = {4, 1, 2};
  unordered_map<int, int> next;
  stack<int> s;
  for (int x : all) {
    while (s.size() && s.top() < x) {
      next[s.top()] = x;
      s.pop();
    }
    s.push(x);
  }
  for (int x : ask) cout << (next.count(x) ? next[x] : -1) << " ";
}

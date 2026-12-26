// expect: sorting:Heap sort
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {9, 4, 7, 1, 8, 3};
  priority_queue<int, vector<int>, greater<int>> q(v.begin(), v.end());
  for (auto& x : v) { x = q.top(); q.pop(); }
  for (int x : v) cout << x << ' ';
}

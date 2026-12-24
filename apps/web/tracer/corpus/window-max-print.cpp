// expect: sliding-window
// allow: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {1, 3, -1, -3, 5, 3, 6, 7};
  int k = 3;
  deque<int> d;
  for (int i = 0; i < (int)v.size(); i++) {
    if (!d.empty() && d.front() == i - k) d.pop_front();
    while (!d.empty() && v[d.back()] < v[i]) d.pop_back();
    d.push_back(i);
    if (i >= k - 1) cout << v[d.front()] << " ";
  }
}

// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
vector<int> finalPrices(vector<int> p) {
  stack<int, vector<int>> open;
  for (int i = 0; i < (int)p.size(); i++) {
    for (; !open.empty() && p[open.top()] >= p[i]; open.pop()) p[open.top()] -= p[i];
    open.push(i);
  }
  return p;
}
int main() {
  for (int x : finalPrices({8, 4, 6, 2, 3})) cout << x << ' ';
}

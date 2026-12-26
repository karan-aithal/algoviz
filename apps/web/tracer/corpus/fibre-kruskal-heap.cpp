// expect: kruskal,union-find
#include <bits/stdc++.h>
using namespace std;
struct Link { int a, b, cost; bool operator<(const Link& o) const { return cost > o.cost; } };
vector<int> up;
int top(int x) { return up[x] < 0 ? x : up[x] = top(up[x]); }
int main() {
  priority_queue<Link> q;
  for (Link l : {Link{0, 1, 4}, {1, 2, 8}, {0, 2, 2}, {2, 3, 6}, {3, 4, 1}, {1, 4, 9}}) q.push(l);
  up.assign(5, -1);
  int sum = 0;
  while (!q.empty()) {
    Link l = q.top(); q.pop();
    int x = top(l.a), y = top(l.b);
    if (x == y) continue;
    up[x] += up[y];
    up[y] = x;
    sum += l.cost;
  }
  cout << sum;
}

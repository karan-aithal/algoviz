// expect: sorting:Merge sort
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
queue<int> sorted(queue<int> q) {
  if (q.size() < 2) return q;
  queue<int> a, b, out;
  while (q.size()) { a.push(q.front()); q.pop(); swap(a, b); }
  a = sorted(a);
  b = sorted(b);
  while (a.size() || b.size()) {
    queue<int>& from = b.empty() || (a.size() && a.front() <= b.front()) ? a : b;
    out.push(from.front());
    from.pop();
  }
  return out;
}
int main() {
  queue<int> q({5, 1, 4, 2, 8, 3});
  q = sorted(q);
  while (q.size()) { cout << q.front() << " "; q.pop(); }
}

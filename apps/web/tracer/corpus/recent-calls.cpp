// expect: sliding-window
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
class Counter {
  queue<int> q;
public:
  int ping(int t) {
    q.push(t);
    while (q.front() < t - 3000) q.pop();
    return q.size();
  }
};
int main() {
  Counter c;
  for (int t : {1, 100, 3001, 3002, 7000}) cout << c.ping(t) << " ";
}

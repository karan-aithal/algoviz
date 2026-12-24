// expect: 
#include <bits/stdc++.h>
using namespace std;
class MyStack {
  queue<int> q;
public:
  void push(int x) {
    q.push(x);
    for (int i = 1; i < q.size(); i++) {
      q.push(q.front());
      q.pop();
    }
  }
  int pop() { int t = q.front(); q.pop(); return t; }
  bool empty() { return q.empty(); }
};
int main() {
  MyStack s;
  for (int i = 1; i <= 4; i++) s.push(i);
  while (!s.empty()) cout << s.pop() << " ";
}

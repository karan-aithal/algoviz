// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  queue<int> q;
  for (int i = 1; i <= 7; i++) q.push(i);
  while (q.size() > 1) {
    for (int k = 0; k < 2; k++) {
      q.push(q.front());
      q.pop();
    }
    q.pop();
  }
  cout << q.front();
}

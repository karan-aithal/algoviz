// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int floor = 1, moved = 0;
  queue<int> calls;
  for (int c : {5, 2, 8, 3}) calls.push(c);
  while (!calls.empty()) {
    int to = calls.front();
    calls.pop();
    while (floor != to) {
      floor += floor < to ? 1 : -1;
      moved++;
    }
  }
  cout << moved;
}

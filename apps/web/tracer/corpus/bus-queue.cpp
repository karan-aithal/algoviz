// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  queue<int> stop;
  int arrivals[] = {3, 0, 4, 2, 5};
  int id = 1, left = 0;
  for (int a : arrivals) {
    for (int i = 0; i < a; i++) stop.push(id++);
    int seats = 3;
    while (seats-- && !stop.empty()) {
      left = stop.front();
      stop.pop();
    }
  }
  cout << left << " " << stop.size();
}

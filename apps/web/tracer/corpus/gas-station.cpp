// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> gas = {1, 2, 3, 4, 5}, cost = {3, 4, 5, 1, 2};
  int total = 0, tank = 0, start = 0;
  for (int i = 0; i < 5; i++) {
    total += gas[i] - cost[i];
    tank += gas[i] - cost[i];
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  cout << (total < 0 ? -1 : start);
}

// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> cost = {10, 15, 20, 5, 1, 30};
  int before = 0, last = 0;
  for (size_t i = 2; i <= cost.size(); i++) {
    int now = min(last + cost[i - 1], before + cost[i - 2]);
    before = last;
    last = now;
  }
  cout << last;
}

// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  deque<int> in;
  int sum = 0;
  size_t best = 99;
  for (int x : {2, 3, 1, 2, 4, 3}) {
    in.push_back(x);
    sum += x;
    while (sum >= 7) {
      best = min(best, in.size());
      sum -= in.front();
      in.pop_front();
    }
  }
  cout << best;
}

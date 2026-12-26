// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
struct Solver {
  vector<int> coins;
  deque<int> hand;
  int found = 0;
  void go(size_t i, int left) {
    if (left == 0) { ++found; return; }
    if (i >= coins.size() || left < 0) return;
    hand.push_back(coins[i]);
    go(i + 1, left - coins[i]);
    hand.pop_back();
    go(i + 1, left);
  }
};
int main() {
  Solver s{{5, 3, 2, 8, 1}, {}, 0};
  s.go(0, 8);
  cout << s.found;
}

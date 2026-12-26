// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> stubs = {3, 34, 4, 12, 5, 2};
  int goal = 9;
  set<int> can = {0};
  for (int s : stubs) {
    set<int> more = can;
    for (int c : can) if (c + s <= goal) more.insert(c + s);
    can = more;
  }
  cout << (can.count(goal) ? "yes" : "no");
}

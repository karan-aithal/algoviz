// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
void pick(int from, int left, vector<int>& now, vector<vector<int>>& all) {
  if (left == 0) {
    all.push_back(now);
    return;
  }
  for (int v = from; v <= 5; v++) {
    now.push_back(v);
    pick(v + 1, left - 1, now, all);
    now.pop_back();
  }
}
int main() {
  vector<int> now;
  vector<vector<int>> all;
  pick(1, 3, now, all);
  cout << all.size();
}

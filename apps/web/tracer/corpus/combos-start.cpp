// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
void pick(int from, int k, vector<int>& got) {
  if (k == 0) {
    for (int x : got) cout << x;
    cout << ' ';
    return;
  }
  for (int x = from; x <= 4; x++) {
    got.push_back(x);
    pick(x + 1, k - 1, got);
    got.pop_back();
  }
}
int main() {
  vector<int> got;
  pick(1, 2, got);
}

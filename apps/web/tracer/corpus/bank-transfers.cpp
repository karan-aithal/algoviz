// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> balance = {100, 50, 75, 20};
  int moves[4][3] = {{0, 1, 30}, {2, 3, 25}, {1, 0, 10}, {3, 2, 40}};
  for (auto& m : moves) {
    if (balance[m[0]] < m[2]) continue;
    balance[m[0]] -= m[2];
    balance[m[1]] += m[2];
  }
  for (int b : balance) cout << b << " ";
}

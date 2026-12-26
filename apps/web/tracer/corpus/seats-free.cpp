// expect: difference-array
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> book = {{1, 2, 10}, {2, 3, 20}, {2, 5, 25}};
  vector<int> seats(6);
  for (auto& b : book) {
    seats[b[0] - 1] += b[2];
    seats[b[1]] -= b[2];
  }
  for (int i = 1; i < 6; i++) seats[i] += seats[i - 1];
  for (int i = 0; i < 5; i++) cout << seats[i] << " ";
}

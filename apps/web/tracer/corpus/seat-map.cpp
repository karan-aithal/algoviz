// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> seats(3, vector<int>(4, 0));
  vector<pair<int, int>> want = {{0, 1}, {2, 3}, {0, 1}, {1, 0}};
  int refused = 0;
  for (auto [r, c] : want) {
    if (seats[r][c]) refused++;
    else seats[r][c] = 1;
  }
  cout << refused;
}

// expect: 
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  int owed = 87;
  map<int, int, greater<int>> given;
  for (int coin : {50, 20, 10, 5, 2, 1})
    while (owed >= coin) { owed -= coin; given[coin]++; }
  for (auto [c, n] : given) cout << n << 'x' << c << ' ';
}

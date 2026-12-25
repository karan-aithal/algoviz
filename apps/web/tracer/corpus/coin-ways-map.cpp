// expect: dp
#include <bits/stdc++.h>
using namespace std;
map<pair<int,int>, int> known;
int coins[] = {1, 2, 5};
int ways(int left, int i) {
  if (left == 0) return 1;
  if (left < 0 || i == 3) return 0;
  if (known.count({left, i})) return known[{left, i}];
  return known[{left, i}] = ways(left - coins[i], i) + ways(left, i + 1);
}
int main() { cout << ways(7, 0); }

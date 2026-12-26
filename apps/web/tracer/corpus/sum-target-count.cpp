// expect: prefix-sum
// allow: hash-lookup,frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {3, 4, 7, 2, -3, 1, 4, 2};
  map<int, int> seen;
  seen[0] = 1;
  int sum = 0, hits = 0;
  for (int x : v) {
    sum += x;
    if (seen.find(sum - 7) != seen.end()) hits += seen[sum - 7];
    seen[sum]++;
  }
  cout << hits;
}

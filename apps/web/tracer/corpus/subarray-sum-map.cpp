// expect: prefix-sum
// allow: hash-lookup, frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 4, 7, 2, -3, 1, 4, 2};
  int k = 7, sum = 0, found = 0;
  unordered_map<int, int> seen;
  seen[0] = 1;
  for (int x : a) {
    sum += x;
    if (seen.count(sum - k)) found += seen[sum - k];
    seen[sum]++;
  }
  cout << found;
}

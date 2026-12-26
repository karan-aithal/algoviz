// expect: prefix-sum
// allow: hash-lookup,frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {1, 2, 3, 0, 3, 2};
  int want = 5, sum = 0, n = 0;
  unordered_map<int, int> had = {{0, 1}};
  for (int x : v) {
    sum += x;
    if (auto it = had.find(sum - want); it != had.end()) n += it->second;
    had[sum]++;
  }
  cout << n;
}

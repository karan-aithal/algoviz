// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {1, 2, 3, 1};
  unordered_set<int> seen;
  bool dup = false;
  for (int x : nums) {
    if (seen.count(x)) { dup = true; break; }
    seen.insert(x);
  }
  cout << dup;
}

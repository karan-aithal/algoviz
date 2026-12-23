// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {2, 7, 11, 15};
  int target = 9;
  unordered_map<int, int> seen;
  for (int i = 0; i < nums.size(); i++) {
    int complement = target - nums[i];
    if (seen.count(complement)) { cout << seen[complement] << " " << i; return 0; }
    seen[nums[i]] = i;
  }
}

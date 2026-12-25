// expect: hash-lookup
// allow: sliding-window
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
  bool containsNearbyDuplicate(vector<int>& nums, int k) {
    unordered_map<int, int> pos;
    for (int i = 0; i < nums.size(); i++) {
      if (pos.count(nums[i]) && i - pos[nums[i]] <= k) return true;
      pos[nums[i]] = i;
    }
    return false;
  }
};
int main() {
  vector<int> v{4, 1, 9, 2, 7, 1};
  cout << boolalpha << Solution().containsNearbyDuplicate(v, 4);
}

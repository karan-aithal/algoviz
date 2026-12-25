// expect: binary-search
// allow: dp
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
  int lengthOfLIS(vector<int>& nums) {
    vector<int> tails;
    for (int num : nums) {
      int left = 0, right = tails.size();
      while (left < right) {
        int mid = left + (right - left) / 2;
        if (tails[mid] < num) left = mid + 1;
        else right = mid;
      }
      if (left == (int)tails.size()) tails.push_back(num);
      else tails[left] = num;
    }
    return tails.size();
  }
};
int main() {
  vector<int> nums = {10, 9, 2, 5, 3, 7, 101, 18};
  cout << Solution().lengthOfLIS(nums);
}

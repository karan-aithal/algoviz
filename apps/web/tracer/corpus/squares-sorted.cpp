// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {-7, -3, -1, 2, 4, 11};
  vector<int> result(nums.size());
  int left = 0, right = nums.size() - 1;
  for (int pos = nums.size() - 1; pos >= 0; pos--) {
    if (abs(nums[left]) > abs(nums[right])) {
      result[pos] = nums[left] * nums[left];
      left++;
    } else {
      result[pos] = nums[right] * nums[right];
      right--;
    }
  }
  for (int x : result) cout << x << " ";
}

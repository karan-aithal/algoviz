// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int findMin(const vector<int>& nums) {
  int lo = 0, hi = nums.size() - 1;
  while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}
int main() { cout << findMin({4, 5, 6, 7, 8, 0, 1, 2}); }

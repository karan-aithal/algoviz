// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums{1, 7, 3, 6, 5, 6};
  int total = accumulate(nums.begin(), nums.end(), 0);
  int leftSum = 0, pivot = -1;
  for (int i = 0; i < nums.size(); i++) {
    if (leftSum == total - leftSum - nums[i]) { pivot = i; break; }
    leftSum += nums[i];
  }
  cout << pivot;
}

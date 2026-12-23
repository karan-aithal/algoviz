// expect: kadane
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
  int current = nums[0], best = nums[0];
  for (int i = 1; i < nums.size(); i++) {
    current = max(nums[i], current + nums[i]);
    best = max(best, current);
  }
  cout << best;
}

// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {-1, 0, 3, 5, 9, 12};
  int target = 9, lo = 0, hi = nums.size() - 1, found = -1;
  while (lo <= hi) {
    int mid = (lo + hi) / 2;
    if (nums[mid] == target) { found = mid; break; }
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  cout << found;
}

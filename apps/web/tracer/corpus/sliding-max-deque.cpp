// expect: sliding-window
// allow: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
  deque<int> dq;
  vector<int> ans;
  for (int i = 0; i < nums.size(); i++) {
    while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
    while (!dq.empty() && nums[dq.back()] < nums[i]) dq.pop_back();
    dq.push_back(i);
    if (i >= k - 1) ans.push_back(nums[dq.front()]);
  }
  return ans;
}
int main() {
  vector<int> v{1, 3, -1, -3, 5, 3, 6, 7};
  for (int x : maxSlidingWindow(v, 3)) cout << x << " ";
}
